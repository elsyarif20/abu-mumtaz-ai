import Link from "next/link";
import type { ReactNode } from "react";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]"><aside className="border-r bg-white p-5"><Link href="/" className="text-lg font-bold">Abu Mumtaz AI</Link><nav className="mt-8 grid gap-2 text-sm">{[["Workspace","/workspace"],["Projects","/projects"],["Deliverables","/deliverables"],["Skills","/skills"],["Knowledge Base","/knowledge"],["Billing","/billing"],["Settings","/settings"]].map(([label,href])=><Link key={href} className="rounded-lg px-3 py-2 hover:bg-slate-100" href={href}>{label}</Link>)}</nav></aside><div>{children}</div></div>;
}
