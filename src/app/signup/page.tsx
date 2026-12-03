"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase/browser";

export default function Signup() {
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [message,setMessage]=useState("");
  async function submit(e:React.FormEvent) { e.preventDefault(); setMessage(""); const {error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:window.location.origin+"/workspace"}}); setMessage(error?.message||"Pendaftaran berhasil. Periksa email untuk konfirmasi."); }
  return <main className="mx-auto max-w-md p-6 py-16"><Link href="/" className="font-bold">Abu Mumtaz AI</Link><h1 className="mt-8 text-3xl font-bold">Buat akun</h1><form onSubmit={submit} className="mt-6 grid gap-4"><input className="field" placeholder="Nama lengkap" value={name} onChange={e=>setName(e.target.value)} required/><input className="field" type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/><input className="field" type="password" placeholder="Password (min. 8 karakter)" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required/><button className="btn">Daftar</button></form>{message&&<p className="mt-4 text-sm">{message}</p>}<p className="mt-5 text-sm text-slate-500">Sudah punya akun? <Link className="text-indigo-600" href="/login">Masuk</Link></p></main>;
}
