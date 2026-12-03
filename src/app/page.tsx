import Link from "next/link";

export default function Home() {
  return <main className="min-h-screen bg-slate-950 text-white">
    <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6"><strong className="text-xl">Abu Mumtaz AI</strong><Link className="rounded-xl border border-slate-600 px-4 py-2" href="/login">Masuk</Link></nav>
    <section className="mx-auto grid max-w-6xl gap-10 px-6 py-24 md:grid-cols-2 md:items-center">
      <div><p className="mb-4 text-sm font-semibold uppercase tracking-[.25em] text-cyan-300">Your AI Agency Workspace</p><h1 className="text-5xl font-bold leading-tight md:text-6xl">Satu ruang kerja. Banyak keahlian AI.</h1><p className="mt-6 max-w-xl text-lg text-slate-300">Ubah brief menjadi strategi, konten, rancangan, dan deliverable melalui tim asisten AI modular.</p><div className="mt-8 flex gap-3"><Link className="btn" href="/signup">Mulai sekarang</Link><Link className="rounded-xl border border-slate-600 px-4 py-3" href="/workspace">Lihat workspace</Link></div></div>
      <div className="card border-slate-700 bg-slate-900 text-white"><p className="text-sm text-cyan-300">AGENCY MANAGER</p><h2 className="mt-3 text-2xl font-semibold">Brief → Plan → Deliverables</h2><div className="mt-6 space-y-3">{["Creative Designer","Marketing Strategist","Content Copywriter","Web Developer","Business Analyst"].map((s)=><div key={s} className="rounded-lg border border-slate-700 px-4 py-3">{s}</div>)}</div></div>
    </section>
  </main>;
}
