import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Card, Disclaimer, Field, PageHeader, btnGhost, inputCls } from "@/components/grind/Parts";
import { useDarkMode } from "@/components/grind/AppShell";
import { useSaved, useSetting, useTasks } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/settings")({
  head: () => meta("Settings", "Personalise your Daily Grind workspace."),
  component: SettingsPage,
});

function SettingsPage() {
  const [name, setName] = useSetting("name", "");
  const [dark, setDark] = useDarkMode();
  const { clear } = useSaved();
  const { setTasks } = useTasks();
  return (
    <div>
      <PageHeader emoji="⚙️" title="Settings" tagline="Make your corner of the café feel like home." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-4">
          <Field label="Your first name (used in your welcome)">
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lisa" />
          </Field>
          <label className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3">
            <span className="text-sm font-medium">🌙 Dark mode (evening roast)</span>
            <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} className="size-5 accent-primary" />
          </label>
        </Card>
        <Card className="space-y-3">
          <h2 className="font-display text-lg font-semibold">Your data</h2>
          <p className="text-sm text-muted-foreground">Tasks and saved work are stored in this browser only.</p>
          <div className="flex flex-wrap gap-2">
            <button className={btnGhost} onClick={() => { if (confirm("Delete all saved work?")) { clear(); toast.success("Saved work cleared"); } }}>Clear saved work</button>
            <button className={btnGhost} onClick={() => { if (confirm("Delete all tasks?")) { setTasks([]); toast.success("Tasks cleared"); } }}>Clear all tasks</button>
          </div>
        </Card>
      </div>
      <Disclaimer />
    </div>
  );
}
