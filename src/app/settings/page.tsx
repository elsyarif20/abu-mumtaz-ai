"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase/browser";
export default function Settings(){const [message,setMessage]=useState("");async function signout(){const {error}=await supabase.auth.signOut();setMessage(error?.message||"Anda telah keluar.");}return <main className="p-6 md:p-10"><h1 className="text-3xl font-bold">Settings</h1><section className="card mt-6 max-w-xl"><h2 className="font-bold">Account</h2><p className="mt-2 text-sm text-slate-500">Kelola sesi akun Anda.</p><button className="btn mt-4" onClick={signout}>Sign out</button>{message&&<p className="mt-3 text-sm">{message}</p>}</section></main>}
