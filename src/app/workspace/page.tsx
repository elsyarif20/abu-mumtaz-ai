"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Workspace() {
  const [brief,setBrief]=useState("");
  const [outputType,setOutputType]=useState("auto");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const router=useRouter();
  async function submit() {
    setBusy(true); setError("");
    try {
      const response=await fetch("/api/agency/run",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({brief,outputType})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Request failed");
      router.push(data.project?.id?"/projects/"+data.project.id:"/projects");
    } catch(e) { setError(e instanceof Error?e.message:"Something went wrong"); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-5xl p-6 md:p-10"><p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">Agency workspace</p><h1 className="mt-2 text-3xl font-bold">Apa yang ingin Anda kerjakan?</h1><p className="mt-2 text-slate-500">Tuliskan brief. Agency Manager akan menyusun rencana dan deliverables.</p><section className="card mt-8"><label className="font-semibold" htmlFor="brief">Project brief</label><textarea id="brief" className="field mt-3 min-h-48" value={brief} onChange={e=>setBrief(e.target.value)} placeholder="Contoh: Buat strategi peluncuran produk edukasi digital untuk guru SMA..." maxLength={8000}/><div className="mt-4 flex flex-wrap items-center justify-between gap-4"><label className="text-sm text-slate-600">Output type <select className="field mt-1" value={outputType} onChange={e=>setOutputType(e.target.value)}>{["auto","text","markdown","prompt","code","strategy","campaign","json"].map(v=><option key={v}>{v}</option>)}</select></label><button className="btn" disabled={busy||brief.trim().length<12} onClick={submit}>{busy?"Sedang memproses...":"Jalankan Agency Manager"}</button></div>{error&&<p className="mt-4 text-sm text-red-600">{error}</p>}</section></main>;
}
