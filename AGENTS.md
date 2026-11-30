# AGENTS.md: Miami Local Guide MCP

The guide for any coding agent working in this repo. `CLAUDE.md` imports this file, so keep this file as the only copy.

## What we're building

**Miami Local Guide MCP** is a context-aware guide that AI agents can call to give advice to tourists visiting Miami.

It's a hackathon demo with a **30-minute build budget**. Simple and working beats complete. When in doubt, cut scope.

There are two sides, both reached from one web app:

| Side | Who | What the chat does |
|---|---|---|
| **Tourist** | Visitor to Miami | Finds relevant places, restaurants and stores, using context: neighborhood, time of day, weather, tourist profile, and session memory. |
| **Business** | Local shop or restaurant | Interviews the owner and fills in their business data, which is published through the MCP server. Owners also log live updates here: availability, weather, dish of the day. |

The landing page (`/`) explains the product and shows two buttons, **I'm a Tourist** and **I'm a Business**. There is **no auth and no login**. A "session" is a random id kept in `localStorage` and sent with every request.

## Tech stack (don't swap these)

- **Runtime:** Bun
- **Server:** Hono (one app serves the pages, the JSON API and the MCP endpoint)
- **Language:** TypeScript, strict mode
- **DB:** SQLite through `bun:sqlite` (no ORM). The file is `data/miami.db`.
- **UI:** Hono JSX (`hono/jsx`) for server-rendered pages, plus a small vanilla `<script>` for the chat box. No React, no bundler.
- **MCP:** `@hono/mcp` + `@modelcontextprotocol/sdk`, Streamable HTTP at `/mcp`
- **LLM:** `@anthropic-ai/sdk`, model `claude-opus-5-5`, `output_config.effort: "low"` for chat speed. Tools are defined with `betaZodTool` and the loop runs through `client.beta.messages.toolRunner`.
- **Validation:** `zod`
- **Hosting:** localhost only (`http://localhost:3000`). No deployment and no Docker.

## Layout

```
src/
  index.ts          # Hono app: pages, /static, /mcp, /mcp/business, /api/*
  schema.ts         # normalization contract: sections, neighborhoods, price, hours, enums, Place type
  db.ts             # bun:sqlite connection + schema + row → Place
  tools/
    define.ts       # ToolDef + callTool (validate, run, errors as JSON)
    tourist.ts      # list_sections, get_context, search_places, get_specials, get_business, save_profile
    business.ts     # upsert_business, add_menu_items, log_update
  mcp.ts            # two MCP servers: /mcp (tourist read tools), /mcp/business (write tools)
  agents/
    run.ts          # shared toolRunner wrapper (refusal handling, fallbacks)
    tourist.ts      # system prompt for tourist chat
    business.ts     # system prompt for business chat
  pages/
    Layout.tsx  Home.tsx  Tourist.tsx  Business.tsx
public/static/chat.js  # vanilla chat client
scripts/
  generate-seed.ts  # one-off: Claude generates data/seed.json
  seed.ts           # loads seed.json into SQLite
data/
  seed.json         # committed; the generated demo data
  miami.db          # gitignored
```

## Core rules

1. **One source of truth for tools.** Every tool is a plain function in `src/tools/*` that takes zod-validated input and returns JSON. The MCP server and the in-app chat agents both wrap these same functions. Never duplicate query logic.
2. **Two MCP endpoints.** `/mcp` exposes the tourist (read) tools to any AI agent. `/mcp/business` exposes the business (write) tools, so an owner's own agent can publish listings and daily updates. The in-app business chat uses the same write tools.
2b. **Normalize at the edge.** All vocab lives in `src/schema.ts`: 6 sections (food, cafe, nightlife, shopping, sights, outdoors), neighborhood slugs, price 1-4, hours as `{mon:"HH:MM-HH:MM"|"closed",…}`, availability and weather enums. Tools accept loose input ("$$", "SoBe", "restaurant") and store and return only normalized values. Every read returns the `Place` shape.
3. **Context-aware means the server injects context.** `get_context` returns the current Miami time (`America/New_York`), day of week, the latest weather log, and the session's saved tourist profile. The tourist agent calls it first.
4. **Session memory** goes in the `sessions` table (profile JSON: budget, interests, group, language EN/ES). Agents update it with `save_profile`.
5. **Dates:** "today" means the current date in `America/New_York`. Dish of the day and availability are stored per date.
6. **Keep the schema small:** `businesses`, `menu_items`, `daily_updates` (dish of day, availability, weather, notes), `sessions`. Add a table only if a demo step needs it.
7. **Bilingual:** reply in the tourist's language (English or Spanish).
8. Treat `stop_reason: "refusal"` as a polite error message in the chat. Don't crash.

## Commands

```bash
bun install
bun run seed:generate   # one-off, needs ANTHROPIC_API_KEY; writes data/seed.json
bun run seed            # (re)creates data/miami.db from seed.json
bun run dev             # bun --hot src/index.ts → http://localhost:3000
bunx @modelcontextprotocol/inspector   # test /mcp manually
```

## Env

`.env` (Bun loads it automatically): `ANTHROPIC_API_KEY=...`, optional `PORT=3000`. Never commit `.env`.

## Working style for agents

- This repo is built in several AI agent environments, including **Mel** (OpenMel, the hackathon host) and **Claude Code**. This file is the shared instructions for all of them. Leave the repo in a state any of them can pick up: tick PLAN.md boxes and keep this file current.

- Follow [PLAN.md](PLAN.md) phase by phase and tick the boxes as you go.
- [DEMO.md](DEMO.md) is the acceptance test. If both demo scripts work, we're done.
- Prefer the smallest change that makes the demo work. No tests beyond a quick `curl` or a browser check.
- Don't add auth, deployment, extra frameworks or styling libraries. A little inline CSS is fine.
