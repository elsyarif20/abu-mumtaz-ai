import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { query } from "@/lib/db";
export async function GET(){try{const user=await getSessionUser();if(!user)return NextResponse.json({error:"Silakan login."},{status:401});const r=await query("select a.id,a.title,a.content,a.type,a.created_at from artifacts a join projects p on p.id=a.project_id where p.user_id=$1 order by a.created_at desc",[user.id]);return NextResponse.json({artifacts:r.rows});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Database error"},{status:500});}}
