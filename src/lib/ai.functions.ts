import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  system: z.string().max(4000),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(60000) }))
    .min(1)
    .max(60),
  webSearch: z.boolean().optional(),
});

export type AiResult = { ok: true; text: string } | { ok: false; error: string };

export const runAi = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }): Promise<AiResult> => {
    try {
      const { streamResponse } = await import("@lovable.dev/ai-gateway");
      const stream = await streamResponse({
        model: "openai/gpt-6.1-sol",
        instructions: data.system,
        input: data.messages.map((m) => ({ role: m.role, content: m.content })),
        ...(data.webSearch ? { tools: [{ type: "web_search" as const }] } : {}),
      });
      let text = "";
      for await (const ev of stream) {
        if (ev.type === "response.output_text.delta") text += ev.delta;
      }
      if (!text.trim()) return { ok: false, error: "The AI returned an empty answer." };
      return { ok: true, text };
    } catch (e) {
      console.error("AI error", e);
      const name = e instanceof Error ? e.name : "";
      if (name === "PaymentRequiredError") return { ok: false, error: "AI credits have run out." };
      if (name === "RateLimitError") return { ok: false, error: "Too many requests — please wait a moment." };
      return { ok: false, error: "The AI connection is unavailable right now." };
    }
  });
