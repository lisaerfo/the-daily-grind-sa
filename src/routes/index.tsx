import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Clock, ArrowRight } from "lucide-react";
import { NAV } from "@/components/grind/AppShell";
import { Card, Disclaimer } from "@/components/grind/Parts";
import { useSetting, useTasks, useSaved } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/")({
  head: () => meta("Dashboard", "Your cosy AI workplace dashboard — less overwhelm, more getting things done."),
  component: Index,
});

const TOOL_BLURB: Record<string, string> = {
  "/email": "Write polished emails in any tone",
  "/meetings": "Turn messy notes into clear actions",
  "/planner": "Brew a realistic schedule",
  "/research": "Understand complex topics fast",
  "/chat": "Brainstorm with your work buddy",
};

function Index() {
  const { tasks } = useTasks();
  const { saved } = useSaved();
  const [name] = useSetting("name", "");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const done = tasks.filter((t) => t.done);
  const pending = tasks.filter((t) => !t.done);
  const pct = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;
  const hour = now?.getHours() ?? 9;
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const upcoming = [...pending].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 4);
  const pendingMins = pending.reduce((s, t) => s + t.minutes, 0);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-cozy sm:p-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="absolute -right-6 -top-6 text-[8rem] opacity-15 select-none" aria-hidden>☕</div>
        <p className="text-sm opacity-80">
          {now ? now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "\u00a0"}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          {greet}{name ? `, ${name}` : ""} 👋
        </h1>
        <p className="mt-2 max-w-lg opacity-90">Pull up a chair — your table is ready. Less overwhelm, more getting things done.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/planner" className="rounded-2xl bg-butter px-4 py-2 text-sm font-semibold text-butter-foreground transition hover:-translate-y-0.5">🗓️ Plan my day</Link>
          <Link to="/chat" className="rounded-2xl border border-primary-foreground/30 px-4 py-2 text-sm font-semibold transition hover:bg-primary-foreground/10">💬 Ask the barista-bot</Link>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { l: "Progress today", v: `${pct}%`, e: "📈" },
          { l: "Completed", v: done.length, e: "✅" },
          { l: "Still brewing", v: pending.length, e: "⏳" },
          { l: "Saved pieces", v: saved.length, e: "📚" },
        ].map((s) => (
          <Card key={s.l} className="p-5!">
            <p className="text-sm text-muted-foreground">{s.e} {s.l}</p>
            <p className="mt-1 font-display text-3xl font-semibold">{s.v}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Productivity overview</h2>
            <Link to="/planner" className="text-sm font-medium text-primary hover:underline">Manage tasks</Link>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-leaf transition-all duration-700" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {done.length} of {tasks.length} tasks done · about {Math.round(pendingMins / 6) / 10}h of work left
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-semibold">⏳ Pending</h3>
              <ul className="space-y-2">
                {pending.slice(0, 5).map((t) => (
                  <li key={t.id} className="flex items-center gap-2 text-sm"><Circle className="size-4 shrink-0 text-muted-foreground" /><span className="truncate">{t.title}</span></li>
                ))}
                {!pending.length && <li className="text-sm text-muted-foreground">All clear — enjoy your coffee ☕</li>}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 text-sm font-semibold">✅ Completed</h3>
              <ul className="space-y-2">
                {done.slice(0, 5).map((t) => (
                  <li key={t.id} className="flex items-center gap-2 text-sm text-muted-foreground line-through"><CheckCircle2 className="size-4 shrink-0 text-leaf" /><span className="truncate">{t.title}</span></li>
                ))}
                {!done.length && <li className="text-sm text-muted-foreground">Nothing yet — one task at a time.</li>}
              </ul>
            </div>
          </div>
        </Card>
        <Card>
          <h2 className="font-display text-xl font-semibold">Upcoming deadlines</h2>
          <ul className="mt-4 space-y-3">
            {upcoming.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 rounded-2xl bg-muted px-3 py-2.5">
                <span className="min-w-0 truncate text-sm font-medium">{t.title}</span>
                <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground"><Clock className="size-3" />{t.deadline}</span>
              </li>
            ))}
            {!upcoming.length && <li className="text-sm text-muted-foreground">No deadlines on the horizon 🌿</li>}
          </ul>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 font-display text-xl font-semibold">Your toolkit</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {NAV.filter((n) => TOOL_BLURB[n.to]).map((n) => (
            <Link key={n.to} to={n.to} className="group rounded-3xl border bg-card p-5 shadow-cozy transition hover:-translate-y-1 hover:border-primary/40">
              <span className="text-3xl">{n.emoji}</span>
              <p className="mt-3 font-semibold">{n.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{TOOL_BLURB[n.to]}</p>
              <ArrowRight className="mt-3 size-4 text-primary transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </div>
      <p className="text-center font-display text-lg italic text-muted-foreground">“One task at a time, one coffee at a time.”</p>
      <Disclaimer />
    </div>
  );
}
