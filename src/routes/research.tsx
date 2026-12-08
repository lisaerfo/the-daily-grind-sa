import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, Disclaimer, Field, OutputPanel, PageHeader, btnPrimary, inputCls } from "@/components/grind/Parts";
import { useAi } from "@/lib/use-ai";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/research")({
  head: () => meta("AI Research Assistant", "Understand complex topics, summarise articles and get insights with sources."),
  component: ResearchPage,
});

const MODES = {
  explain: "Explain a topic simply",
  summarise: "Summarise an article or text",
  insights: "Key insights & recommendations",
} as const;
type Mode = keyof typeof MODES;

function ResearchPage() {
  const [mode, setMode] = useState<Mode>("explain");
  const [input, setInput] = useState("");
  const [web, setWeb] = useState(true);
  const [out, setOut] = useState("");
  const ai = useAi();
  async function go() {
    const task =
      mode === "explain"
        ? "Explain this topic clearly for a busy professional, building from basics to nuance."
        : mode === "summarise"
          ? "Summarise this article/text and identify the most important information."
          : "Analyse this and provide key insights and practical recommendations.";
    const text = await ai.run({
      system:
        "You are a careful workplace research assistant. Return markdown with sections: ## Overview, ## Key points, ## Insights, ## Recommendations, ## Sources. In Sources, list real links you actually used as markdown links; if none, say 'No external sources used — verify independently.' Flag uncertainty honestly.",
      messages: [{ role: "user", content: `${task}\n\n${input}` }],
      webSearch: web,
      demoText: `## Overview\nA sample overview of your topic.\n\n## Key points\n- Point one\n- Point two\n\n## Insights\n- Example insight\n\n## Recommendations\n- Example recommendation\n\n## Sources\nNo external sources used — verify independently.`,
    });
    setOut(text);
  }
  return (
    <div>
      <PageHeader emoji="🔎" title="AI Research Assistant" tagline="Complicated topics, made as smooth as a flat white." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`rounded-2xl border px-3 py-2 text-sm transition ${mode === m ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-accent"}`}>{MODES[m]}</button>
            ))}
          </div>
          <Field label={mode === "summarise" ? "Paste the article or text" : "Topic or question"}>
            <textarea className={`${inputCls} min-h-56`} value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "summarise" ? "Paste text here…" : "e.g. How does the EU AI Act affect small businesses?"} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={web} onChange={(e) => setWeb(e.target.checked)} className="size-4 accent-primary" />
            Search the web for up-to-date sources
          </label>
          <button className={btnPrimary} disabled={!input.trim() || ai.loading} onClick={go}>✨ Research</button>
        </Card>
        <OutputPanel value={out} onChange={setOut} onRegenerate={go} loading={ai.loading} demo={ai.demo} tool="Research" title={input.slice(0, 60)} empty="Your research brief, with sources where available, will appear here." />
      </div>
      <Disclaimer />
    </div>
  );
}
