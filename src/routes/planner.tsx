import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { Card, Disclaimer, Field, OutputPanel, PageHeader, btnPrimary, btnGhost, inputCls } from "@/components/grind/Parts";
import { useAi } from "@/lib/use-ai";
import { useTasks, uid, type Priority, type Task } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/planner")({
  head: () => meta("AI Task Planner", "Manage tasks and let AI brew a realistic daily or weekly schedule."),
  component: PlannerPage,
});

const PRI: Record<Priority, string> = { high: "🔥 High", medium: "☕ Medium", low: "🌿 Low" };
const blank = { title: "", deadline: "", priority: "medium" as Priority, minutes: 30 };

function PlannerPage() {
  const { tasks, setTasks } = useTasks();
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState<string | null>(null);
  const [edit, setEdit] = useState<Task | null>(null);
  const [hours, setHours] = useState(6);
  const [span, setSpan] = useState<"daily" | "weekly">("daily");
  const [out, setOut] = useState("");
  const ai = useAi();

  function addTask() {
    if (!form.title.trim()) return;
    setTasks([...tasks, { ...form, id: uid(), done: false }]);
    setForm(blank);
  }
  const update = (t: Task) => setTasks(tasks.map((x) => (x.id === t.id ? t : x)));

  async function plan() {
    const list = tasks.filter((t) => !t.done).map((t) => `- ${t.title} | deadline: ${t.deadline || "none"} | priority: ${t.priority} | estimate: ${t.minutes} min`).join("\n");
    const text = await ai.run({
      system:
        "You are a realistic productivity planner. Build a schedule in markdown that respects deadlines, priorities and available time, includes short breaks, and never overbooks. If work doesn't fit, say what to move or delegate. Use a table (Time | Task | Notes) per day, then ## Tips.",
      messages: [{ role: "user", content: `Make a ${span} schedule. Available time: ${hours} hours per day. Today is ${new Date().toDateString()}.\nTasks:\n${list}` }],
      demoText: `## Today\n| Time | Task | Notes |\n|---|---|---|\n${tasks.filter((t) => !t.done).map((t, i) => `| Block ${i + 1} | ${t.title} | ${t.minutes} min |`).join("\n")}\n\n## Tips\n- Take a 10-minute coffee break between blocks ☕`,
    });
    setOut(text);
  }

  return (
    <div>
      <PageHeader emoji="🗓️" title="AI Task Planner" tagline="Less overwhelm, more getting things done." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card className="space-y-3">
            <h2 className="font-display text-lg font-semibold">Add a task</h2>
            <input className={inputCls} placeholder="Task name" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} onKeyDown={(e) => e.key === "Enter" && addTask()} />
            <div className="grid grid-cols-3 gap-2">
              <input type="date" aria-label="Deadline" className={inputCls} value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
              <select aria-label="Priority" className={inputCls} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
                {(Object.keys(PRI) as Priority[]).map((p) => <option key={p} value={p}>{PRI[p]}</option>)}
              </select>
              <input type="number" min={5} step={5} aria-label="Minutes" className={inputCls} value={form.minutes} onChange={(e) => setForm({ ...form, minutes: Number(e.target.value) || 0 })} />
            </div>
            <button className={btnPrimary} onClick={addTask} disabled={!form.title.trim()}>+ Add task</button>
          </Card>
          <Card>
            <h2 className="mb-3 font-display text-lg font-semibold">Your tasks ({tasks.filter((t) => !t.done).length} pending)</h2>
            <ul className="space-y-2">
              {tasks.map((t) =>
                editId === t.id && edit ? (
                  <li key={t.id} className="space-y-2 rounded-2xl bg-muted p-3">
                    <input className={inputCls} value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
                    <div className="grid grid-cols-3 gap-2">
                      <input type="date" className={inputCls} value={edit.deadline} onChange={(e) => setEdit({ ...edit, deadline: e.target.value })} />
                      <select className={inputCls} value={edit.priority} onChange={(e) => setEdit({ ...edit, priority: e.target.value as Priority })}>
                        {(Object.keys(PRI) as Priority[]).map((p) => <option key={p} value={p}>{PRI[p]}</option>)}
                      </select>
                      <input type="number" className={inputCls} value={edit.minutes} onChange={(e) => setEdit({ ...edit, minutes: Number(e.target.value) || 0 })} />
                    </div>
                    <div className="flex gap-2">
                      <button className={btnGhost} onClick={() => { update(edit); setEditId(null); }}><Check className="size-3.5" /> Save</button>
                      <button className={btnGhost} onClick={() => setEditId(null)}><X className="size-3.5" /> Cancel</button>
                    </div>
                  </li>
                ) : (
                  <li key={t.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-muted px-3 py-2.5">
                    <input type="checkbox" aria-label={`Complete ${t.title}`} checked={t.done} onChange={() => update({ ...t, done: !t.done })} className="size-4 accent-primary" />
                    <div className="min-w-0">
                      <p className={`truncate text-sm font-medium ${t.done ? "text-muted-foreground line-through" : ""}`}>{t.title}</p>
                      <p className="text-xs text-muted-foreground">{PRI[t.priority]} · {t.minutes} min{t.deadline ? ` · due ${t.deadline}` : ""}</p>
                    </div>
                    <div className="flex gap-1">
                      <button aria-label="Edit task" className="rounded-lg p-1.5 hover:bg-accent" onClick={() => { setEditId(t.id); setEdit(t); }}><Pencil className="size-4" /></button>
                      <button aria-label="Delete task" className="rounded-lg p-1.5 text-destructive hover:bg-accent" onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))}><Trash2 className="size-4" /></button>
                    </div>
                  </li>
                ),
              )}
              {!tasks.length && <li className="text-sm text-muted-foreground">No tasks yet — add your first one above.</li>}
            </ul>
          </Card>
          <Card className="space-y-3">
            <h2 className="font-display text-lg font-semibold">Brew my schedule</h2>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Hours available per day">
                <input type="number" min={1} max={16} className={inputCls} value={hours} onChange={(e) => setHours(Number(e.target.value) || 1)} />
              </Field>
              <Field label="Plan for">
                <select className={inputCls} value={span} onChange={(e) => setSpan(e.target.value as "daily" | "weekly")}>
                  <option value="daily">Today</option>
                  <option value="weekly">This week</option>
                </select>
              </Field>
            </div>
            <button className={btnPrimary} disabled={!tasks.some((t) => !t.done) || ai.loading} onClick={plan}>✨ Create schedule</button>
          </Card>
        </div>
        <OutputPanel value={out} onChange={setOut} onRegenerate={plan} loading={ai.loading} demo={ai.demo} tool="Schedule" title={`${span === "daily" ? "Daily" : "Weekly"} plan`} empty="Your realistic schedule will appear here." />
      </div>
      <Disclaimer />
    </div>
  );
}
