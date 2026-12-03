"use client";
import Link from "next/link";
import { useEffect,useState } from "react";
import { supabase } from "@/lib/supabase/browser";

export default function Projects() {
 const [items,setItems]=useState<{id:string;title:string;status:string;created_at:string}[]>([]);
 const [error,setError]=useState("");
 useEffect(()=>{let live=true;(async()=>{const {data:{user}}=await supabase.auth.getUser();if(!user){setError("Silakan masuk untuk melihat project.");return;}const {data,error}=await supabase.from("projects").select("id,title,status,created_at").order("created_at",{ascending:false});if(live){if(error)setError(error.message);else setItems(data||[]);}})();return()=>{live=false;};},[]);
 return <main className="p-6 md:p-10"><h1 className="text-3xl font-bold">Projects</h1><p className="mt-2 text-slate-500">Daftar pekerjaan yang pernah dijalankan.</p><div className="mt-6 grid gap-3">{items.map(x=><Link className="card" href={"/projects/"+x.id} key={x.id}><div className="flex justify-between gap-4"><strong>{x.title}</strong><span className="text-sm text-slate-500">{x.status}</span></div><p className="mt-2 text-xs text-slate-400">{new Date(x.created_at).toLocaleString("id-ID")}</p></Link>)}</div>{error&&<p className="mt-5 text-sm text-amber-700">{error}</p>}{!error&&!items.length&&<p className="mt-5 text-slate-500">Belum ada project.</p>}</main>;
}
