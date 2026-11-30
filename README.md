# Miami Local Guide MCP

A context-aware Miami guide that any AI agent can call through MCP.

- **Tourists** chat in English or Spanish. Recommendations fit the current time, the weather, what's open now and their saved preferences, and come from live local data.
- **Businesses** get listed by chatting, then post daily updates like their dish of the day and how busy they are. A restaurant posts "ceviche mixto" and tourists find it seconds later.

Built with Bun, Hono, SQLite and Claude, across several AI agent environments including Mel and Claude Code. The demo data is AI-generated and fictional.

Built for the **OpenMel hackathon** (hosted by OpenMel).

## Demo

![Demo](docs/media/demo.gif)

**Video (55 s):** [docs/media/demo-full.mp4](docs/media/demo-full.mp4). Per demo: [tourist](docs/media/demo-tourist.mp4), [business](docs/media/demo-business.mp4). Waits for Claude are sped up.

| Tourist asks for ceviche | Business goes live | Tourist finds the new place |
|---|---|---|
| ![](docs/media/04-tourist-ceviche.png) | ![](docs/media/07-business-live.png) | ![](docs/media/08-tourist-finds-new-place.png) |

All screenshots are in [docs/media/](docs/media/).

## How we build it

We work across several AI agent environments, mainly **Mel** and **Claude** (Claude Code). All of them follow the same instructions in [AGENTS.md](AGENTS.md) (`CLAUDE.md` just imports it), so any agent can pick up where another left off. Progress is tracked in [PLAN.md](PLAN.md).

## Run it

```bash
bun install
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env   # or log in once with `ant auth login`
bun run seed                                  # creates data/miami.db with today's demo data
bun run dev                                   # http://localhost:3000
```

## Demo data

[`data/seed.json`](data/seed.json) holds the demo data: 29 Miami businesses with menus and dishes of the day. **The data is AI-generated and fictional, made only for this demo.** The businesses, menus, prices, hours and specials are made up. Neighborhood names are real but nothing else is. Don't use it as a real travel guide.

`bun run seed` builds `data/miami.db` from it and stamps the daily updates with today's date, so re-run it on each demo day.

## MCP endpoints

- `http://localhost:3000/mcp`: read tools for any AI agent (`list_sections`, `get_context`, `search_places`, `get_specials`, `get_business`)
- `http://localhost:3000/mcp/business`: write tools for business owners' agents (`upsert_business`, `add_menu_items`, `log_update`)

```bash
claude mcp add --transport http miami-guide http://localhost:3000/mcp
```

See [AGENTS.md](AGENTS.md) for the architecture and [DEMO.md](DEMO.md) for the demo scripts.
