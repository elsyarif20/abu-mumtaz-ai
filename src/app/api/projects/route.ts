import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { query } from "@/lib/db";
export async function GET(){try{const user=await getSessionUser();if(!user)return NextResponse.json({error:"Silakan login."},{status:401});const r=await query("select id,title,status,created_at from projects where user_id=$1 order by created_at desc",[user.id]);return NextResponse.json({projects:r.rows});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Database error"},{status:500});}}
