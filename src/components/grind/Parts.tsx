import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Copy, Save, RefreshCw, Pencil, Eye, ShieldAlert, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { useSaved } from "@/lib/store";

export function PageHeader({ emoji, title, tagline }: { emoji: string; title: string; tagline: string }) {
  return (
    <div className="mb-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">
        <span className="mr-2">{emoji}</span>
        {title}
      </h1>
      <p className="mt-2 text-muted-foreground">{tagline}</p>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-3xl border bg-card p-5 shadow-cozy sm:p-6 ${className}`}>{children}</div>;
}

export const inputCls =
  "w-full rounded-2xl border bg-background px-4 py-2.5 text-sm outline-hidden transition focus:ring-3 focus:ring-ring/40";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-cozy transition hover:-translate-y-0.5 hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border bg-card px-3 py-2 text-xs font-medium transition hover:bg-accent disabled:opacity-50";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

export function DemoBanner({ reason }: { reason: string | null }) {
  if (!reason) return null;
  return (
    <div className="mb-4 flex items-start gap-2 rounded-2xl border border-butter bg-butter/30 p-3 text-sm">
      <FlaskConical className="mt-0.5 size-4 shrink-0" />
      <span>
        <strong>Demo mode:</strong> {reason} Showing a sample result so you can explore — this was not written by the AI.
      </span>
    </div>
  );
}

export function Disclaimer() {
  return (
    <div className="mt-6 flex items-start gap-2 rounded-2xl bg-muted p-4 text-xs text-muted-foreground">
      <ShieldAlert className="mt-0.5 size-4 shrink-0" />
      <p>
        <strong className="text-foreground">Responsible AI:</strong> AI can make mistakes. Verify important information and
        review generated content before using it. Handle confidential workplace information carefully and avoid pasting
        sensitive personal or client data.
      </p>
    </div>
  );
}

export function Thinking() {
  return (
    <div className="flex items-center gap-3 py-10 text-sm text-muted-foreground">
      <span className="text-2xl animate-bounce">☕</span> Brewing your result…
    </div>
  );
}

export function OutputPanel({
  value, onChange, onRegenerate, loading, tool, title, demo, empty,
}: {
  value: string; onChange: (v: string) => void; onRegenerate: () => void; loading: boolean;
  tool: string; title: string; demo: string | null; empty: string;
}) {
  const [editing, setEditing] = useState(false);
  const { add } = useSaved();
  return (
    <Card className="min-h-80">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold">Your result</h2>
        {value && !loading && (
          <div className="flex flex-wrap gap-2">
            <button className={btnGhost} onClick={() => setEditing(!editing)}>
              {editing ? <Eye className="size-3.5" /> : <Pencil className="size-3.5" />} {editing ? "Preview" : "Edit"}
            </button>
            <button className={btnGhost} onClick={() => { void navigator.clipboard.writeText(value); toast.success("Copied to clipboard"); }}>
              <Copy className="size-3.5" /> Copy
            </button>
            <button className={btnGhost} onClick={() => { add({ tool, title: title || "Untitled", content: value }); toast.success("Saved to your shelf 📚"); }}>
              <Save className="size-3.5" /> Save
            </button>
            <button className={btnGhost} onClick={onRegenerate}>
              <RefreshCw className="size-3.5" /> Regenerate
            </button>
          </div>
        )}
      </div>
      <DemoBanner reason={value ? demo : null} />
      {loading ? (
        <Thinking />
      ) : !value ? (
        <p className="py-10 text-center text-sm text-muted-foreground">{empty}</p>
      ) : editing ? (
        <textarea className={`${inputCls} min-h-96 font-mono`} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <div className="prose prose-sm max-w-none text-foreground"><ReactMarkdown>{value}</ReactMarkdown></div>
      )}
    </Card>
  );
}
