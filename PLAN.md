# PLAN.md: 30-minute build

The target is for both scripts in [DEMO.md](DEMO.md) to run end-to-end on localhost. Times are budgets, not estimates. If a phase runs over, cut the "stretch" items.

## Phase 0: Scaffold (3 min)
- [x] `bun init`, then add `hono @hono/mcp @modelcontextprotocol/sdk @anthropic-ai/sdk zod`
- [x] `tsconfig.json`: `"jsx": "react-jsx"`, `"jsxImportSource": "hono/jsx"`, strict
- [x] `package.json` scripts: `dev`, `seed`, `seed:generate`
- [x] `.gitignore`: `node_modules`, `.env`, `data/miami.db`

## Phase 1: DB and seed data (7 min)
- [x] `src/db.ts` with the schema:
  - `businesses(id, name, category, neighborhood, address, price_level, tags, description, hours, lat, lng)`
  - `menu_items(id, business_id, name, description, price)`
  - `daily_updates(id, business_id, date, dish_of_day, availability, weather, note, created_at)`
  - `sessions(id, role, profile_json, updated_at)`
- [ ] `scripts/generate-seed.ts`: one Claude call (structured output, JSON) that generates about 25 fictional Miami businesses across Brickell, South Beach, Wynwood, Little Havana and Coconut Grove, with menus and **today's** daily updates. Constraint: at least 2 restaurants have **ceviche** as today's dish of the day (for the demo). Writes `data/seed.json`.
- [x] `scripts/seed.ts`: drop, create and insert from `seed.json`. Dates are rewritten to *today*, so the demo works on any day.

## Phase 2: Tools (5 min)
- [x] `src/tools/tourist.ts`
  - `get_context({session_id})`: Miami time and day, latest weather, saved profile
  - `search_places({neighborhood?, category?, query?, price_max?, open_now?})`
  - `get_specials({date?, query?})`: today's dish of the day and availability (for example "ceviche")
  - `get_business({id})`
  - `save_profile({session_id, profile})`
- [x] `src/tools/business.ts`
  - `upsert_business({...})` returns the id
  - `add_menu_items({business_id, items[]})`
  - `log_update({business_id, dish_of_day?, availability?, weather?, note?})`, which writes today's row

## Phase 3: MCP endpoint (3 min)
- [x] `src/mcp.ts`: `McpServer` registers the tourist tools; mount it with `StreamableHTTPTransport` from `@hono/mcp` at `/mcp`
- [x] Smoke test with MCP Inspector: call `get_specials({query:"ceviche"})`

## Phase 4: Chat agents and API (7 min)
- [x] `src/agents/tourist.ts`: system prompt (friendly local Miami guide, call `get_context` first, recommend 2–3 options with why, neighborhood and price, match the user's language) plus `toolRunner` with the tourist tools
- [x] `src/agents/business.ts`: system prompt (onboarding assistant that asks one question at a time: name, category, neighborhood, hours, price, menu highlights, then today's dish, availability and weather; saves as it goes, then summarizes what's now live on the MCP) plus `toolRunner` with the business tools and `get_business`
- [x] `POST /api/chat/:role` with body `{session_id, business_id?, messages}` returns `{reply, messages, business_id?}`. History stays on the client, so the server is stateless apart from SQLite.
- [x] Settings: `model: "claude-opus-5-5"`, `max_tokens: 16000`, `output_config: { effort: "low" }`; handle `stop_reason === "refusal"`

## Phase 5: Pages (5 min)
- [x] `/`: hero ("Miami Local Guide: ask like a local"), a short explainer of the MCP, and two buttons
- [x] `/tourist` and `/business`: the shared `Chat.tsx` (message list, input, send). A small inline script handles the `session_id` in localStorage and `fetch` to `/api/chat/:role`.
- [x] Business page: a side panel showing "Your MCP listing" (fetches `GET /api/business/:id` after each reply)

## Done =
- [ ] Both scripts in DEMO.md pass in the browser
- [x] `/mcp` answers the ceviche question from MCP Inspector or Claude Code

## Stretch (only if there's time left)
- Live weather from Open-Meteo (free, no key) in place of the logged weather
- Show the MCP connection snippet on the landing page (`claude mcp add --transport http miami http://localhost:3000/mcp`)
- Per-business MCP resource: `miami://business/{id}`
- Stream chat responses
