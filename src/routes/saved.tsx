import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, PageHeader, btnGhost, inputCls } from "@/components/grind/Parts";
import { useSaved } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/saved")({
  head: () => meta("Saved Work", "Everything you've brewed and saved, in one place."),
  component: SavedPage,
});

function SavedPage() {
  const { saved, remove } = useSaved();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const list = saved.filter((s) => (s.title + s.content + s.tool).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHeader emoji="📚" title="Saved Work" tagline="Your shelf of finished brews." />
      <input className={`${inputCls} mb-4`} placeholder="Search saved work…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((s) => (
          <Card key={s.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="rounded-full bg-butter px-2.5 py-0.5 text-xs font-medium text-butter-foreground">{s.tool}</span>
                <h3 className="mt-2 truncate font-semibold">{s.title}</h3>
                <p className="text-xs text-muted-foreground">{new Date(s.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button aria-label="Copy" className="rounded-lg p-1.5 hover:bg-accent" onClick={() => { void navigator.clipboard.writeText(s.content); toast.success("Copied"); }}><Copy className="size-4" /></button>
                <button aria-label="Delete" className="rounded-lg p-1.5 text-destructive hover:bg-accent" onClick={() => remove(s.id)}><Trash2 className="size-4" /></button>
              </div>
            </div>
            <div className={`prose prose-sm mt-3 max-w-none text-foreground ${open === s.id ? "" : "line-clamp-4"}`}><ReactMarkdown>{s.content}</ReactMarkdown></div>
            <button className={`${btnGhost} mt-3`} onClick={() => setOpen(open === s.id ? null : s.id)}>{open === s.id ? "Show less" : "Read more"}</button>
          </Card>
        ))}
      </div>
      {!list.length && <p className="py-16 text-center text-muted-foreground">☕ Nothing saved yet. Hit “Save” on any result to keep it here.</p>}
    </div>
  );
}
