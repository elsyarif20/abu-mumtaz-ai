import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { z } from "zod";
import { query } from "@/lib/db";
import { createSession } from "@/lib/auth";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
export async function POST(req: Request) {
  try {
    const input = schema.parse(await req.json());
    const result = await query<{id:string;email:string;full_name:string;password_hash:string}>("select id,email,full_name,password_hash from profiles where email=$1", [input.email.toLowerCase()]);
    const user = result.rows[0];
    if (!user || !(await compare(input.password,user.password_hash))) return NextResponse.json({ error: "Email atau password tidak valid." }, { status: 401 });
    await createSession(user);
    return NextResponse.json({ user: { id:user.id,email:user.email,full_name:user.full_name } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Login gagal." }, { status: e instanceof z.ZodError ? 400 : 500 });
  }
}
