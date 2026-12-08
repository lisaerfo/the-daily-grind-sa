import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { runAi } from "./ai.functions";

type Msg = { role: "user" | "assistant"; content: string };
export function useAi() {
  const call = useServerFn(runAi);
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState<string | null>(null);
  async function run(opts: { system: string; messages: Msg[]; webSearch?: boolean; demoText: string }) {
    setLoading(true);
    try {
      const res = await call({
        data: { system: opts.system, messages: opts.messages, ...(opts.webSearch ? { webSearch: true } : {}) },
      });
      if (res.ok) {
        setDemo(null);
        return res.text;
      }
      setDemo(res.error);
      return opts.demoText;
    } catch {
      setDemo("The AI connection is unavailable right now.");
      return opts.demoText;
    } finally {
      setLoading(false);
    }
  }
  return { run, loading, demo };
}
