import { useState } from "react";
import { Bell, Search } from "lucide-react";

type Props = { title: string; total: number };

// A tidy component that should produce no findings.
export function Header({ title, total }: Props) {
  const [open, setOpen] = useState(false);
  const label = `Total ${total.toLocaleString("en-US")}`;
  return (
    <header className="flex h-14 items-center gap-3 border-b border-zinc-800 px-6">
      <h1 className="text-xl font-medium tracking-tight">{title}</h1>
      <span className="text-sm tabular-nums text-zinc-400">{label}</span>
      <button
        className="ms-auto rounded-lg px-3 py-2 text-sm transition-colors hover:bg-zinc-800 active:scale-[.98]"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <Bell size={16} strokeWidth={1.5} />
      </button>
      {!open && <Search size={16} strokeWidth={1.5} />}
      <div style={{ padding: 16, gap: 8, marginTop: 24 }} className="bg-gradient-to-b from-zinc-900 to-zinc-950" />
      {open ? <p className="text-sm text-zinc-400">No new notifications</p> : null}
    </header>
  );
}
