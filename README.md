# Miami Local Guide MCP

A Miami guide that any AI agent can call through MCP. Tourists get recommendations that fit the time, the weather and what's open now. Local businesses get listed and post daily specials just by chatting.

Built for the **OpenMel hackathon** with Mel and Claude Code. The demo data is AI-generated and fictional.

## Demo

![Demo](docs/media/demo.gif)

**Video (55 s):** [docs/media/demo-full.mp4](docs/media/demo-full.mp4). Per demo: [tourist](docs/media/demo-tourist.mp4), [business](docs/media/demo-business.mp4). Waits for Claude are sped up.

| Tourist asks for ceviche | Business goes live | Tourist finds the new place |
|---|---|---|
| ![](docs/media/04-tourist-ceviche.png) | ![](docs/media/07-business-live.png) | ![](docs/media/08-tourist-finds-new-place.png) |

All screenshots are in [docs/media/](docs/media/).

## Scope and design decisions

This is a **hackathon demo, built in under an hour and not maintained**. The goal was for two demo scripts ([DEMO.md](DEMO.md)) to work end to end on localhost, not to build a production product.

The architecture was chosen to fit that time limit:

- **SQLite** (`bun:sqlite`, no ORM) with four tables, so there's no database server to set up.
- **One Hono app** serves the pages, the JSON API and both MCP endpoints. It runs on **Bun** with no bundler, server-rendered JSX and a small vanilla chat script.
- **No auth, no deployment and no tests** beyond the demo scripts and `curl` checks. A "session" is a random id in `localStorage`.
- **The tools are defined once** and shared by the MCP server and the in-app chat agents.
- **The data is fictional** and AI-generated, and the weather comes from a business's daily log instead of a live API.

A production version would need a real database, authentication on `/mcp/business`, real business data, tests and hosting.

## How we build it

We work across several AI agent environments, mainly **Mel** and **Claude** (Claude Code). All of them follow the same instructions in [AGENTS.md](AGENTS.md) (`CLAUDE.md` just imports it), so any agent can pick up where another left off. Progress is tracked in [PLAN.md](PLAN.md).

## Run it

Needs [Bun](https://bun.sh) 1.4 or newer and an Anthropic API key.

```bash
bun install
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env   # or log in once with `ant auth login`
bun run seed                                  # creates data/miami.db with today's demo data
bun run dev                                   # http://localhost:3000
```

For pinned versions, a smoke-test script and known risks, see [REPRODUCE.md](REPRODUCE.md).

## Demo data

[`data/seed.json`](data/seed.json) holds the demo data: 29 Miami businesses with menus and dishes of the day. **The data is AI-generated and fictional, made only for this demo.** The businesses, menus, prices, hours and specials are made up. Neighborhood names are real but nothing else is. Don't use it as a real travel guide.

`bun run seed` builds `data/miami.db` from it and stamps the daily updates with today's date, so re-run it on each demo day.

## MCP endpoints

- `http://localhost:3000/mcp`: read tools for any AI agent (`list_sections`, `get_context`, `search_places`, `get_specials`, `get_business`)
- `http://localhost:3000/mcp/business`: write tools for business owners' agents (`upsert_business`, `add_menu_items`, `log_update`, plus `get_business`)

```bash
claude mcp add --transport http miami-guide http://localhost:3000/mcp
```

See [AGENTS.md](AGENTS.md) for the architecture and [DEMO.md](DEMO.md) for the demo scripts.
