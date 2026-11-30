import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import { logger } from "hono/logger";
import Anthropic from "@anthropic-ai/sdk";
import { touristMcp, businessMcp } from "./mcp";
import { callTool } from "./tools/define";
import { getBusiness, getSpecials, listSections, searchPlaces } from "./tools/tourist";
import { touristChat } from "./agents/tourist";
import { businessChat } from "./agents/business";
import { Home } from "./pages/Home";
import { TouristPage } from "./pages/Tourist";
import { BusinessPage } from "./pages/Business";

const app = new Hono();
app.use(logger());

// ---------- Pages ----------
const page = (node: unknown) => `<!doctype html>${node}`;
app.get("/", (c) => c.html(page(Home())));
app.get("/tourist", (c) => c.html(page(TouristPage())));
app.get("/business", (c) => c.html(page(BusinessPage())));
app.use("/static/*", serveStatic({ root: "./public" }));

// ---------- MCP ----------
app.all("/mcp", touristMcp);          // public read tools for any AI agent
app.all("/mcp/business", businessMcp); // write tools for business owners' agents

// ---------- JSON API (same tool functions) ----------
const api = new Hono();
const tool = (t: Parameters<typeof callTool>[0], input: unknown) => {
  const { ok, result } = callTool(t, input);
  return { ok, result };
};

api.get("/sections", (c) => c.json((tool(listSections, {}).result as any).sections));
api.get("/places", (c) => {
  const { category, neighborhood, q } = c.req.query();
  const { ok, result } = tool(searchPlaces, { category: category || undefined, neighborhood: neighborhood || undefined, query: q || undefined, limit: 30 });
  return ok ? c.json((result as any).places) : c.json(result, 400);
});
api.get("/specials", (c) => c.json((tool(getSpecials, {}).result as any).places));
api.get("/business/:id", (c) => {
  const { ok, result } = tool(getBusiness, { id: c.req.param("id") });
  return ok ? c.json(result) : c.json(result, 404);
});

api.post("/chat/:role", async (c) => {
  const role = c.req.param("role");
  const body = await c.req.json<{ session_id?: string; business_id?: string; messages?: any[] } | null>().catch(() => null);
  if (!body || typeof body.session_id !== "string" || !body.session_id || !Array.isArray(body.messages) || body.messages.length === 0)
    return c.json({ error: "session_id and messages are required" }, 400);
  try {
    if (role === "tourist") return c.json(await touristChat(body.session_id, body.messages));
    if (role === "business") return c.json(await businessChat(body.business_id || undefined, body.messages));
    return c.json({ error: "role must be tourist or business" }, 404);
  } catch (e) {
    console.error(e);
    if (e instanceof Anthropic.AuthenticationError || String(e).includes("authentication method"))
      return c.json({ error: "The server has no valid ANTHROPIC_API_KEY. Add it to .env and restart." }, 500);
    if (e instanceof Anthropic.RateLimitError) return c.json({ error: "Too many requests, try again in a moment." }, 429);
    if (e instanceof Anthropic.APIError) return c.json({ error: `Claude API error (${e.status}). Try again.` }, 502);
    return c.json({ error: "Something went wrong. Try again." }, 500);
  }
});
app.route("/api", api);

export default { port: Number(process.env.PORT ?? 3000), fetch: app.fetch, idleTimeout: 120 };
