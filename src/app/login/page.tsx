"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function Login() {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
 async function submit(e:React.FormEvent) { e.preventDefault();setBusy(true);setMessage("");try{const r=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Login gagal");router.push("/workspace");}catch(e){setMessage(e instanceof Error?e.message:"Login gagal");}finally{setBusy(false);}}
 return <main className="mx-auto max-w-md p-6 py-16"><Link href="/" className="font-bold">Abu Mumtaz AI</Link><h1 className="mt-8 text-3xl font-bold">Masuk</h1><form onSubmit={submit} className="mt-6 grid gap-4"><input className="field" type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/><input className="field" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="btn" disabled={busy}>{busy?"Memproses...":"Masuk"}</button></form>{message&&<p className="mt-4 text-sm text-red-600">{message}</p>}<p className="mt-5 text-sm text-slate-500">Belum punya akun? <Link className="text-indigo-600" href="/signup">Daftar</Link></p></main>;
}