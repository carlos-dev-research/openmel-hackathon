# Miami Local Guide MCP

A context-aware Miami guide that AI agents can call through MCP. Tourists chat to get recommendations from live local data, and businesses chat to publish their listing and daily updates (dish of the day, availability, weather).

Built for the **OpenMel hackathon** (hosted by OpenMel).

## How we build it

We work across several AI agent environments, mainly **Mel** and **Claude** (Claude Code). All of them follow the same instructions in [AGENTS.md](AGENTS.md) (`CLAUDE.md` just imports it), so any agent can pick up where another left off. Progress is tracked in [PLAN.md](PLAN.md).

## Run it

```bash
bun install
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env   # or log in once with `ant auth login`
bun run seed                                  # creates data/miami.db with today's demo data
bun run dev                                   # http://localhost:3000
```

## MCP endpoints

- `http://localhost:3000/mcp`: read tools for any AI agent (`list_sections`, `get_context`, `search_places`, `get_specials`, `get_business`)
- `http://localhost:3000/mcp/business`: write tools for business owners' agents (`upsert_business`, `add_menu_items`, `log_update`)

```bash
claude mcp add --transport http miami-guide http://localhost:3000/mcp
```

See [AGENTS.md](AGENTS.md) for the architecture and [DEMO.md](DEMO.md) for the demo scripts.
