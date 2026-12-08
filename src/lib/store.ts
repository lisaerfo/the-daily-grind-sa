import { useSyncExternalStore } from "react";

export type Priority = "high" | "medium" | "low";
export type Task = { id: string; title: string; deadline: string; priority: Priority; minutes: number; done: boolean };
export type SavedItem = { id: string; tool: string; title: string; content: string; createdAt: string };

const listeners = new Set<() => void>();
const cache = new Map<string, unknown>();

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  if (cache.has(key)) return cache.get(key) as T;
  let v = fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw) v = JSON.parse(raw) as T;
  } catch {
    /* ignore */
  }
  cache.set(key, v);
  return v;
}
function write<T>(key: string, v: T) {
  cache.set(key, v);
  localStorage.setItem(key, JSON.stringify(v));
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
export const uid = () => Math.random().toString(36).slice(2, 10);

const today = (d = 0) => {
  const x = new Date();
  x.setDate(x.getDate() + d);
  return x.toISOString().slice(0, 10);
};
const seedTasks = (): Task[] => [
  { id: "s1", title: "Draft Q1 project proposal", deadline: today(1), priority: "high", minutes: 90, done: false },
  { id: "s2", title: "Reply to client feedback", deadline: today(0), priority: "medium", minutes: 30, done: false },
  { id: "s3", title: "Team stand-up notes", deadline: today(0), priority: "low", minutes: 15, done: true },
  { id: "s4", title: "Prepare presentation slides", deadline: today(3), priority: "medium", minutes: 60, done: false },
];
const EMPTY_TASKS: Task[] = [];
const EMPTY_SAVED: SavedItem[] = [];

export function useTasks() {
  const tasks = useSyncExternalStore(subscribe, () => read("dg-tasks", seedTasks()), () => EMPTY_TASKS);
  return {
    tasks,
    setTasks: (t: Task[]) => write("dg-tasks", t),
  };
}
export function useSaved() {
  const saved = useSyncExternalStore(subscribe, () => read("dg-saved", EMPTY_SAVED), () => EMPTY_SAVED);
  return {
    saved,
    add: (i: Omit<SavedItem, "id" | "createdAt">) =>
      write("dg-saved", [{ ...i, id: uid(), createdAt: new Date().toISOString() }, ...saved]),
    remove: (id: string) => write("dg-saved", saved.filter((s) => s.id !== id)),
    clear: () => write("dg-saved", []),
  };
}
export function useSetting<T>(key: string, fallback: T) {
  const v = useSyncExternalStore(subscribe, () => read(`dg-set-${key}`, fallback), () => fallback);
  return [v, (n: T) => write(`dg-set-${key}`, n)] as const;
}
