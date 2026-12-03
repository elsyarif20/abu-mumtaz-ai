import { NextResponse } from "next/server";
import { RunSchema } from "@/lib/skills";
import { runAgency } from "@/lib/agency";
import { getSessionUser } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req: Request) {
 try {
  const input=RunSchema.parse(await req.json());
  const user=await getSessionUser();
  if(!user)return NextResponse.json({error:"Authentication required. Please sign in."},{status:401});
  if(!process.env.OPENAI_API_KEY)return NextResponse.json({error:"AI service is not configured. Add OPENAI_API_KEY to server environment."},{status:503});
  const member=await query<{workspace_id:string}>("select workspace_id from workspace_members where user_id=$1 order by created_at asc limit 1",[user.id]);
  const workspace=member.rows[0];if(!workspace)return NextResponse.json({error:"No workspace found for this account."},{status:403});
  const sub=await query<{plan:string}>("select plan from subscriptions where workspace_id=$1",[workspace.workspace_id]);
  const plan=sub.rows[0]?.plan||"free";const limit=plan==="agency"?1000:plan==="pro"?250:25;
  const month=await query<{count:string}>("select count(*)::text as count from usage_logs where workspace_id=$1 and event_type='agency_run' and created_at >= date_trunc('month',now())",[workspace.workspace_id]);
  if(Number(month.rows[0]?.count||0)>=limit)return NextResponse.json({error:`Monthly run limit reached (${limit} runs on ${plan} plan).`},{status:429});
  const recent=await query<{count:string}>("select count(*)::text as count from usage_logs where user_id=$1 and event_type='agency_run' and created_at >= now()-interval '1 minute'",[user.id]);
  if(Number(recent.rows[0]?.count||0)>=3)return NextResponse.json({error:"Rate limit: wait a minute before another run."},{status:429});
  const result=await runAgency(input.brief,input.outputType);
  if(!Array.isArray(result.deliverables)||!Array.isArray(result.plan)||!Array.isArray(result.selectedSkills))throw new Error("AI output failed schema checks");
  const title=String(result.title||input.brief.slice(0,70));
  const projectRes=await query<{id:string}>("insert into projects(workspace_id,user_id,title,brief,status,selected_skills,execution_plan) values($1,$2,$3,$4,'completed',$5,$6) returning id",[workspace.workspace_id,user.id,title,input.brief,JSON.stringify(result.selectedSkills),JSON.stringify(result.plan)]);
  const project=projectRes.rows[0];
  const artifacts=[];
  for(const item of result.deliverables){const a=await query("insert into artifacts(workspace_id,project_id,skill_id,title,type,content) values($1,$2,$3,$4,$5,$6) returning *",[workspace.workspace_id,project.id,item.skillId||null,item.title,item.type,item.content]);artifacts.push(a.rows[0]);}
  await query("insert into usage_logs(workspace_id,user_id,event_type,project_id,tokens) values($1,$2,'agency_run',$3,0)",[workspace.workspace_id,user.id,project.id]);
  return NextResponse.json({project,artifacts,result});
 }catch(error){const message=error instanceof Error?error.message:"Unexpected server error";return NextResponse.json({error:message},{status:error instanceof Error&&error.name==="ZodError"?400:500});}
}
