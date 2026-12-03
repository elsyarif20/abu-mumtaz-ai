"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";

export default function Login() {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [message,setMessage]=useState(""); const router=useRouter();
 async function submit(e:React.FormEvent) { e.preventDefault(); const {error}=await supabase.auth.signInWithPassword({email,password}); if(error) setMessage(error.message); else router.push("/workspace"); }
 return <main className="mx-auto max-w-md p-6 py-16"><Link href="/" className="font-bold">Abu Mumtaz AI</Link><h1 className="mt-8 text-3xl font-bold">Masuk</h1><form onSubmit={submit} className="mt-6 grid gap-4"><input className="field" type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/><input className="field" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="btn">Masuk</button></form>{message&&<p className="mt-4 text-sm text-red-600">{message}</p>}<p className="mt-5 text-sm text-slate-500">Belum punya akun? <Link className="text-indigo-600" href="/signup">Daftar</Link></p></main>;
}
