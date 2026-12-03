"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect,useState } from "react";

type Artifact={id:string;title:string;content:string;type:string};
export default function ProjectDetail(){
 const params=useParams<{id:string}>(); const [project,setProject]=useState<{title:string;brief:string;artifacts:Artifact[]}|null>(null); const [error,setError]=useState("");
 useEffect(()=>{fetch("/api/projects/"+params.id).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setProject(d.project);}).catch(e=>setError(e.message));},[params.id]);
 return <main className="p-6 md:p-10"><Link href="/projects" className="text-sm text-indigo-600">← Projects</Link>{error&&<p className="mt-6 text-red-600">{error}</p>}{project&&<><h1 className="mt-5 text-3xl font-bold">{project.title}</h1><p className="mt-3 whitespace-pre-wrap text-slate-600">{project.brief}</p><h2 className="mt-8 text-xl font-bold">Deliverables</h2><div className="mt-4 grid gap-4">{project.artifacts?.map(a=><article className="card" key={a.id}><div className="flex justify-between"><h3 className="font-bold">{a.title}</h3><span className="text-xs text-slate-500">{a.type}</span></div><pre className="mt-3 whitespace-pre-wrap text-sm">{a.content}</pre><button className="btn mt-4" onClick={()=>navigator.clipboard.writeText(a.content)}>Copy</button></article>)}</div></>}</main>;
}
