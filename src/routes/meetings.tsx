import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, Disclaimer, Field, OutputPanel, PageHeader, btnPrimary, inputCls } from "@/components/grind/Parts";
import { useAi } from "@/lib/use-ai";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/meetings")({
  head: () => meta("Meeting Notes Summarizer", "Turn notes and transcripts into decisions, action items and deadlines."),
  component: MeetingsPage,
});

function MeetingsPage() {
  const [notes, setNotes] = useState("");
  const [title, setTitle] = useState("");
  const [out, setOut] = useState("");
  const ai = useAi();
  async function go() {
    const text = await ai.run({
      system:
        "You summarise workplace meetings. Return markdown with these sections: ## Summary, ## Key discussion points, ## Decisions, ## Action items (a table with columns Task | Owner | Deadline; write 'Unassigned'/'Not set' when missing), ## Open questions. Only use facts from the notes; never invent names or dates.",
      messages: [{ role: "user", content: `Meeting: ${title || "Untitled"}\n\nNotes:\n${notes}` }],
      demoText: `## Summary\nA sample summary of your meeting.\n\n## Key discussion points\n- Point one\n- Point two\n\n## Decisions\n- Example decision\n\n## Action items\n| Task | Owner | Deadline |\n|---|---|---|\n| Follow up | Unassigned | Not set |\n\n## Open questions\n- None noted`,
    });
    setOut(text);
  }
  return (
    <div>
      <PageHeader emoji="📝" title="Meeting Notes Summarizer" tagline="From scribbles to clarity, before your latte cools." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <Field label="Meeting name (optional)">
            <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Weekly marketing sync" />
          </Field>
          <Field label="Paste your notes or transcript">
            <textarea className={`${inputCls} min-h-72`} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Sarah: We need the launch deck by Thursday…" />
          </Field>
          <button className={btnPrimary} disabled={!notes.trim() || ai.loading} onClick={go}>✨ Summarise meeting</button>
        </Card>
        <OutputPanel value={out} onChange={setOut} onRegenerate={go} loading={ai.loading} demo={ai.demo} tool="Meeting notes" title={title || notes.slice(0, 50)} empty="Summary, decisions and action items will appear here." />
      </div>
      <Disclaimer />
    </div>
  );
}
