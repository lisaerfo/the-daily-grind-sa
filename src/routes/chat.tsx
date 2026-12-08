import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Send, Copy, Save, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, DemoBanner, Disclaimer, PageHeader, btnGhost, inputCls } from "@/components/grind/Parts";
import { useAi } from "@/lib/use-ai";
import { useSaved } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/chat")({
  head: () => meta("Workplace Chatbot", "Your personal workplace assistant for questions, ideas and problem solving."),
  component: ChatPage,
});

type Msg = { role: "user" | "assistant"; content: string };
const SYSTEM =
  "You are The Daily Grind's friendly workplace assistant — warm, concise and practical, like a helpful barista who's also a great colleague. Help with questions, brainstorming, professional communication, organising work and problem solving. Use markdown.";
const STARTERS = ["Brainstorm names for a team offsite", "How do I say no to extra work politely?", "Help me prioritise a busy week", "Give me feedback-delivery tips"];

function ChatPage() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const ai = useAi();
  const { add } = useSaved();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), [msgs, ai.loading]);

  async function send(history: Msg[]) {
    setMsgs(history);
    const reply = await ai.run({ system: SYSTEM, messages: history, demoText: "This is a sample reply in demo mode. Once the AI is reachable, I'll answer your actual question! ☕" });
    setMsgs([...history, { role: "assistant", content: reply }]);
  }
  function submit(text = input) {
    if (!text.trim() || ai.loading) return;
    setInput("");
    void send([...msgs, { role: "user", content: text.trim() }]);
  }
  function regenerate() {
    const last = msgs[msgs.length - 1];
    if (last?.role === "assistant") void send(msgs.slice(0, -1));
  }

  return (
    <div>
      <PageHeader emoji="💬" title="Workplace Chatbot" tagline="Grab a seat — what's on your mind today?" />
      <Card className="flex h-[65vh] flex-col p-0! sm:p-0!">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {!msgs.length && (
            <div className="py-8 text-center">
              <p className="text-4xl">☕</p>
              <p className="mt-2 font-display text-lg">Ask me anything about your work day</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {STARTERS.map((s) => <button key={s} className={btnGhost} onClick={() => submit(s)}>{s}</button>)}
              </div>
            </div>
          )}
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-1`}>
              <div className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                {m.role === "assistant" ? (
                  <>
                    <div className="prose prose-sm max-w-none text-foreground"><ReactMarkdown>{m.content}</ReactMarkdown></div>
                    <div className="mt-2 flex gap-1.5">
                      <button className={btnGhost} onClick={() => { void navigator.clipboard.writeText(m.content); toast.success("Copied"); }}><Copy className="size-3" /> Copy</button>
                      <button className={btnGhost} onClick={() => { add({ tool: "Chat", title: msgs[i - 1]?.content.slice(0, 60) ?? "Chat reply", content: m.content }); toast.success("Saved 📚"); }}><Save className="size-3" /> Save</button>
                      {i === msgs.length - 1 && <button className={btnGhost} onClick={regenerate}><RefreshCw className="size-3" /> Regenerate</button>}
                    </div>
                  </>
                ) : (
                  <p className="whitespace-pre-wrap">{m.content}</p>
                )}
              </div>
            </div>
          ))}
          {ai.loading && <p className="text-sm text-muted-foreground"><span className="inline-block animate-bounce">☕</span> Brewing a reply…</p>}
          <div ref={end} />
        </div>
        <div className="border-t p-3 sm:p-4">
          <DemoBanner reason={msgs.length ? ai.demo : null} />
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <input className={inputCls} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your message…" aria-label="Message" />
            {!!msgs.length && <button type="button" aria-label="Clear chat" className="grid size-11 shrink-0 place-items-center rounded-2xl border hover:bg-accent" onClick={() => setMsgs([])}><Trash2 className="size-4" /></button>}
            <button type="submit" aria-label="Send" disabled={!input.trim() || ai.loading} className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground disabled:opacity-50"><Send className="size-4" /></button>
          </form>
        </div>
      </Card>
      <Disclaimer />
    </div>
  );
}
