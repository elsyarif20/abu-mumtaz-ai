import { NextResponse } from "next/server";
export async function GET() {
 return NextResponse.json({ status:"ok", service:"abu-mumtaz-ai", timestamp:new Date().toISOString(), configured:{ neon:Boolean(process.env.DATABASE_URL), auth:Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length>=32), openai:Boolean(process.env.OPENAI_API_KEY) } });
}
