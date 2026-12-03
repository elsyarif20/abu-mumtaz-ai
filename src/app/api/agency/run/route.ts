import { NextResponse } from "next/server";
import { RunSchema } from "@/lib/skills";
import { runAgency } from "@/lib/agency";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const input = RunSchema.parse(await req.json());
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Authentication required. Please sign in." }, { status: 401 });
    if (!process.env.OPENAI_API_KEY) return NextResponse.json({ error: "AI service is not configured. Add OPENAI_API_KEY to server environment." }, { status: 503 });

    const { data: workspace, error: workspaceError } = await supabase.from("workspace_members").select("workspace_id").eq("user_id", user.id).limit(1).maybeSingle();
    if (workspaceError) throw workspaceError;
    if (!workspace) return NextResponse.json({ error: "No workspace found for this account." }, { status: 403 });

    const { data: subscription } = await supabase.from("subscriptions").select("plan").eq("workspace_id", workspace.workspace_id).maybeSingle();
    const plan = subscription?.plan || "free";
    const limit = plan === "agency" ? 1000 : plan === "pro" ? 250 : 25;
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const { count: monthlyCount, error: monthlyError } = await supabase.from("usage_logs").select("id", { count: "exact", head: true }).eq("workspace_id", workspace.workspace_id).eq("event_type", "agency_run").gte("created_at", monthStart.toISOString());
    if (monthlyError) throw monthlyError;
    if ((monthlyCount || 0) >= limit) return NextResponse.json({ error: `Monthly run limit reached (${limit} runs on ${plan} plan).` }, { status: 429 });

    const { count: recentCount, error: recentError } = await supabase.from("usage_logs").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("event_type", "agency_run").gte("created_at", new Date(Date.now() - 60_000).toISOString());
    if (recentError) throw recentError;
    if ((recentCount || 0) >= 3) return NextResponse.json({ error: "Rate limit: wait a minute before another run." }, { status: 429 });

    const result = await runAgency(input.brief, input.outputType);
    if (!Array.isArray(result.deliverables) || !Array.isArray(result.plan) || !Array.isArray(result.selectedSkills)) throw new Error("AI output failed schema checks");
    const title = String(result.title || input.brief.slice(0, 70));
    const { data: project, error: projectError } = await supabase.from("projects").insert({ workspace_id: workspace.workspace_id, user_id: user.id, title, brief: input.brief, status: "completed", selected_skills: result.selectedSkills, execution_plan: result.plan }).select().single();
    if (projectError) throw projectError;
    const rows = result.deliverables.map((item: { title: string; type: string; content: string; skillId?: string }) => ({ workspace_id: workspace.workspace_id, project_id: project.id, skill_id: item.skillId || null, title: item.title, type: item.type, content: item.content }));
    const { data: artifacts, error: artifactError } = await supabase.from("artifacts").insert(rows).select();
    if (artifactError) throw artifactError;
    const { error: usageError } = await supabase.from("usage_logs").insert({ workspace_id: workspace.workspace_id, user_id: user.id, event_type: "agency_run", project_id: project.id, tokens: 0 });
    if (usageError) throw usageError;
    return NextResponse.json({ project, artifacts, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error";
    const status = error instanceof Error && error.name === "ZodError" ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
