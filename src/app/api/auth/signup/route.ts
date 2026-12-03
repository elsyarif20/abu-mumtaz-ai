import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { query } from "@/lib/db";
import { createSession } from "@/lib/auth";

const schema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(254), password: z.string().min(8).max(128) });
export async function POST(req: Request) {
  try {
    const input = schema.parse(await req.json());
    const email = input.email.toLowerCase();
    const existing = await query("select id from profiles where email=$1", [email]);
    if (existing.rowCount) return NextResponse.json({ error: "Email sudah terdaftar." }, { status: 409 });
    const passwordHash = await hash(input.password, 12);
    const result = await query<{id:string;email:string;full_name:string}>(`insert into profiles(email,full_name,password_hash) values($1,$2,$3) returning id,email,full_name`, [email,input.name,passwordHash]);
    const user = result.rows[0];
    const workspace = await query<{id:string}>(`insert into workspaces(name,owner_id) values($1,$2) returning id`, [input.name+" Workspace",user.id]);
    await query("insert into workspace_members(workspace_id,user_id,role) values($1,$2,'owner')", [workspace.rows[0].id,user.id]);
    await query("insert into subscriptions(workspace_id,plan) values($1,'free')", [workspace.rows[0].id]);
    await createSession(user);
    return NextResponse.json({ user }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Pendaftaran gagal.";
    return NextResponse.json({ error: message }, { status: e instanceof z.ZodError ? 400 : 500 });
  }
}
