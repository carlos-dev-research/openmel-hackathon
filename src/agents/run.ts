import Anthropic from "@anthropic-ai/sdk";
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { ToolError } from "@anthropic-ai/sdk/lib/tools/ToolError";
import type { BetaMessageParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { callTool, type ToolDef } from "../tools/define";

const client = new Anthropic();
export const MODEL = "claude-opus-5-5";

/** Wrap a shared ToolDef as a tool-runner tool. `onResult` lets an agent observe results (e.g. new business id). */
export function asRunnerTool(t: ToolDef<any>, onResult?: (name: string, result: any) => void) {
  return betaZodTool({
    name: t.name,
    description: t.description,
    inputSchema: t.input,
    run: (input) => {
      const { ok, result } = callTool(t, input);
      if (!ok) throw new ToolError(JSON.stringify(result));
      onResult?.(t.name, result);
      return JSON.stringify(result);
    },
  });
}

export type ChatResult = { reply: string; messages: BetaMessageParam[] };

/** Run one chat turn: the tool runner loops over tool calls until Claude answers. */
export async function runChat(opts: {
  system: string;        // stable prompt (cached)
  context: string;       // per-request context (session id, business id…)
  tools: ReturnType<typeof asRunnerTool>[];
  messages: BetaMessageParam[];
}): Promise<ChatResult> {
  // Thinking blocks are bound to the exact system prompt + earlier messages they were made under,
  // so the history must stay append-only: the top-level system prompt never changes, and the
  // per-request context (session id, business id) goes in as a mid-conversation system message,
  // appended only when it differs from the last one already in the history.
  const lastContext = [...opts.messages].reverse().find((m) => m.role === "system");
  const lastText = typeof lastContext?.content === "string" ? lastContext.content : undefined;
  const messages_in: BetaMessageParam[] =
    lastText === opts.context ? opts.messages : [...opts.messages, { role: "system", content: opts.context }];

  const runner = client.beta.messages.toolRunner({
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort: "low" },
    // drop_block: chats saved before this fix (system prompt used to change mid-chat) degrade
    // gracefully instead of failing with a 400.
    thinking: { type: "adaptive", block_binding: { prefix_mismatch_behavior: "drop_block" } },
    betas: ["server-side-fallback-2026-07-01", "thinking-binding-controls-2026-08-01"],
    fallbacks: "default", // if Opus declines, the API retries on a fallback model
    system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
    tools: opts.tools,
    messages: messages_in,
    max_iterations: 10,
  });
  const final = await runner.runUntilDone();
  const messages = [...runner.params.messages];
  if (final.stop_reason === "tool_use" && messages.at(-1)?.role !== "assistant") {
    // max_iterations hit: history ends with tool results. Close the turn with plain text
    // (re-pushing final.content would repeat its tool_use ids and break the next request).
    const reply = "Sorry, that took me too many steps. Could you ask again a bit more simply? / ¿Me lo preguntas de otra forma?";
    messages.push({ role: "assistant", content: reply });
    return { reply, messages };
  }
  if (messages.at(-1)?.role !== "assistant") messages.push({ role: "assistant", content: final.content });

  if (final.stop_reason !== "refusal" && final.content.some((b) => b.type === "tool_use")) {
    // Cut off mid tool call (e.g. max_tokens): an unanswered tool_use would 400 the next request, so drop this turn.
    return { reply: "Sorry, I got cut off. Please send that again. / Se me cortó, ¿lo envías otra vez?", messages: opts.messages.slice(0, -1) };
  }

  if (final.stop_reason === "refusal") {
    return {
      reply: "Sorry, I can't help with that one. Ask me about places to eat, drink, shop or explore in Miami! / Lo siento, no puedo ayudar con eso.",
      // Drop the refused turn so the conversation can continue cleanly.
      messages: opts.messages.slice(0, -1),
    };
  }
  const reply = final.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
  return { reply: reply || "(no reply)", messages };
}
