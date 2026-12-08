import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard, Mail, NotebookPen, CalendarCheck, Search, MessageCircle, Bookmark, Settings, Menu, X, Moon, Sun, Coffee,
} from "lucide-react";
import { useSetting } from "@/lib/store";

export const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, emoji: "☕" },
  { to: "/email", label: "Smart Email", icon: Mail, emoji: "✉️" },
  { to: "/meetings", label: "Meeting Notes", icon: NotebookPen, emoji: "📝" },
  { to: "/planner", label: "Task Planner", icon: CalendarCheck, emoji: "🗓️" },
  { to: "/research", label: "Research", icon: Search, emoji: "🔎" },
  { to: "/chat", label: "Workplace Chat", icon: MessageCircle, emoji: "💬" },
  { to: "/saved", label: "Saved Work", icon: Bookmark, emoji: "📚" },
  { to: "/settings", label: "Settings", icon: Settings, emoji: "⚙️" },
] as const;

export function useDarkMode() {
  const [dark, setDark] = useSetting("dark", false);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  return [dark, setDark] as const;
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((n) => {
        const active = n.to === "/" ? path === "/" : path.startsWith(n.to);
        return (
          <Link
            key={n.to}
            to={n.to}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all ${
              active ? "bg-primary text-primary-foreground shadow-cozy" : "text-sidebar-foreground hover:bg-sidebar-accent"
            }`}
          >
            <n.icon className="size-4 shrink-0" />
            <span>{n.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid size-10 place-items-center rounded-2xl bg-butter text-butter-foreground shadow-cozy">
        <Coffee className="size-5" />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg font-semibold">The Daily Grind</span>
        <span className="block text-xs text-muted-foreground">Your ideas, brewed better</span>
      </span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useDarkMode();
  const toggle = (
    <button
      onClick={() => setDark(!dark)}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="grid size-9 place-items-center rounded-xl border bg-card transition hover:bg-accent"
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-6 border-r bg-sidebar p-5 lg:flex">
        <Brand />
        <NavList />
        <div className="mt-auto rounded-2xl bg-leaf/15 p-4 text-sm">
          <p className="font-display font-semibold">🌿 Brewing tip</p>
          <p className="mt-1 text-muted-foreground">One task at a time, one coffee at a time.</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{dark ? "Evening roast" : "Morning blend"}</span>
            {toggle}
          </div>
        </div>
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/85 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <div className="flex gap-2">
          {toggle}
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-9 place-items-center rounded-xl border bg-card">
            <Menu className="size-4" />
          </button>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-foreground/30" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 animate-in slide-in-from-left flex-col gap-6 bg-sidebar p-5">
            <div className="flex items-center justify-between">
              <Brand />
              <button onClick={() => setOpen(false)} aria-label="Close menu"><X className="size-5" /></button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
