"use client";
import { useEffect,useState } from "react";
import { supabase } from "@/lib/supabase/browser";

type Item={id:string;title:string;content:string;type:string;created_at:string};
export default function Deliverables(){
 const [items,setItems]=useState<Item[]>([]); const [error,setError]=useState("");
 useEffect(()=>{(async()=>{const {data:{user}}=await supabase.auth.getUser();if(!user){setError("Silakan masuk terlebih dahulu.");return;}const {data,error}=await supabase.from("artifacts").select("id,title,content,type,created_at").order("created_at",{ascending:false});if(error)setError(error.message);else setItems(data||[]);})();},[]);
 return <main className="p-6 md:p-10"><h1 className="text-3xl font-bold">Deliverables</h1><p className="mt-2 text-slate-500">Kumpulan hasil kerja Agency Manager.</p><div className="mt-6 grid gap-4">{items.map(x=><article className="card" key={x.id}><h2 className="font-bold">{x.title}</h2><pre className="mt-3 whitespace-pre-wrap text-sm">{x.content}</pre><button className="btn mt-4" onClick={()=>navigator.clipboard.writeText(x.content)}>Copy content</button></article>)}</div>{error&&<p className="mt-4 text-amber-700">{error}</p>}</main>;
}
