import { z } from "zod";

/** One tool, defined once. MCP and the chat agents both wrap these. */
export type ToolDef<S extends z.ZodObject = z.ZodObject> = {
  name: string;
  description: string;
  input: S;
  run: (input: z.infer<S>) => unknown;
};

export const defineTool = <S extends z.ZodObject>(t: ToolDef<S>) => t;

/** Validate + run, turning thrown errors into a JSON error the model can read and fix. */
export function callTool(t: ToolDef<any>, raw: unknown): { ok: boolean; result: unknown } {
  const parsed = t.input.safeParse(raw ?? {});
  if (!parsed.success) return { ok: false, result: { error: z.prettifyError(parsed.error) } };
  try {
    return { ok: true, result: t.run(parsed.data) };
  } catch (e) {
    return { ok: false, result: { error: e instanceof Error ? e.message : String(e) } };
  }
}
