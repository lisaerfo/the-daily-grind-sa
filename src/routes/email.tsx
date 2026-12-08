import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, Disclaimer, Field, OutputPanel, PageHeader, btnPrimary, inputCls } from "@/components/grind/Parts";
import { useAi } from "@/lib/use-ai";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/email")({
  head: () => meta("Smart Email Generator", "Write clear, polished emails in the tone you need."),
  component: EmailPage,
});

const TONES = ["Formal", "Friendly", "Professional", "Persuasive"] as const;

function EmailPage() {
  const [about, setAbout] = useState("");
  const [recipient, setRecipient] = useState("A colleague");
  const [tone, setTone] = useState<string>("Professional");
  const [sender, setSender] = useState("");
  const [out, setOut] = useState("");
  const ai = useAi();

  async function go() {
    const text = await ai.run({
      system:
        "You are an expert workplace email writer. Return markdown: first line '**Subject:** ...', a blank line, then the full email body with greeting and sign-off. No commentary.",
      messages: [{ role: "user", content: `Write an email.\nRecipient: ${recipient}\nTone: ${tone}\nSender name: ${sender || "(leave a placeholder)"}\nWhat it's about:\n${about}` }],
      demoText: `**Subject:** Quick update on ${about.slice(0, 40) || "our project"}\n\nHi there,\n\nI hope you're well. I wanted to share a quick update regarding ${about || "the project"}. Please let me know if you have any questions.\n\nBest regards,\n${sender || "[Your name]"}`,
    });
    setOut(text);
  }

  return (
    <div>
      <PageHeader emoji="✉️" title="Smart Email Generator" tagline="Tell us the gist — we'll brew the words." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <Field label="What's the email about?">
            <textarea className={`${inputCls} min-h-36`} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="e.g. Ask my manager to move Friday's review to Monday because the client data arrives late" />
          </Field>
          <Field label="Who is it for?">
            <select className={inputCls} value={recipient} onChange={(e) => setRecipient(e.target.value)}>
              {["A colleague", "My manager", "My team", "A client", "A new business contact", "A supplier / vendor", "HR"].map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <div>
            <span className="text-sm font-medium">Tone</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TONES.map((t) => (
                <button key={t} type="button" onClick={() => setTone(t)} className={`rounded-2xl border px-3 py-2 text-sm transition ${tone === t ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-accent"}`}>{t}</button>
              ))}
            </div>
          </div>
          <Field label="Your name (optional)">
            <input className={inputCls} value={sender} onChange={(e) => setSender(e.target.value)} />
          </Field>
          <button className={btnPrimary} disabled={!about.trim() || ai.loading} onClick={go}>✨ Generate email</button>
        </Card>
        <OutputPanel value={out} onChange={setOut} onRegenerate={go} loading={ai.loading} demo={ai.demo} tool="Email" title={about.slice(0, 60)} empty="Your freshly brewed email will appear here." />
      </div>
      <Disclaimer />
    </div>
  );
}
