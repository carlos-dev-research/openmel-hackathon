# REPRODUCE.md: run the demo from a fresh clone

Everything needed is in this repo. Two things are deliberately left out: the SQLite database, which is rebuilt from `data/seed.json`, and the Anthropic API key.

## Requirements

| What | Version used | Notes |
|---|---|---|
| [Bun](https://bun.sh) | 1.4.5 | 1.4+ is required (`bun check` and `bun:sqlite`) |
| Anthropic API key | — | Only the chat pages need it. The pages, the database and the MCP endpoints work without it. |
| OS | Linux (tested) | macOS should work the same way |

Dependency versions are pinned in `bun.lock`. When this was archived (December 2026) they were: `@anthropic-ai/sdk` 1.15.0, `@hono/mcp` 0.3.6, `@modelcontextprotocol/sdk` 1.32.2, `hono` 4.13.23, `zod` 4.6.7, `typescript` 7.0.2.

## Steps

```bash
git clone https://github.com/carlos-dev-research/openmel-hackathon.git
cd openmel-hackathon

bun install --frozen-lockfile                 # exact versions from bun.lock
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env    # or log in once with `ant auth login`
bun run seed                                  # builds data/miami.db, stamps specials with today's date
bun run typecheck                             # should print: No type errors
bun run dev                                   # http://localhost:3000 (set PORT=... to change it)
```

Re-run `bun run seed` on each demo day. The dishes of the day are stored per date, so on a later day `get_specials` finds nothing until you reseed.

## Check that it works

With the server running, this script checks the pages, both MCP endpoints and the seeded data. It doesn't need an API key.

```bash
#!/usr/bin/env bash
set -e
BASE=${BASE:-http://localhost:3000}
H=(-H 'content-type: application/json' -H 'accept: application/json, text/event-stream')

for p in / /tourist /business /static/chat.js; do
  echo "$p -> $(curl -s -o /dev/null -w '%{http_code}' "$BASE$p")"     # expect 200
done

echo "tourist MCP tools:"
curl -s "$BASE/mcp" "${H[@]}" -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | grep -o '"name":"[a-z_]*"'

echo "business MCP tools:"
curl -s "$BASE/mcp/business" "${H[@]}" -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | grep -o '"name":"[a-z_]*"'

echo "ceviche specials today (expect count 2):"
curl -s "$BASE/mcp" "${H[@]}" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_specials","arguments":{"query":"ceviche"}}}' \
  | grep -o 'count[^,]*'
```

Then run the two browser scripts in [DEMO.md](DEMO.md), which need the API key. They are the acceptance test.

## Known risks for reproducing later

- **The model and API betas can be retired.** The chat uses `claude-opus-5-5` and two beta flags (`server-side-fallback-2026-07-01`, `thinking-binding-controls-2026-08-01`) in [src/agents/run.ts](src/agents/run.ts). If the API rejects them, change `MODEL` to a current model and remove the `betas`, `fallbacks` and `thinking.block_binding` options. The MCP endpoints don't call the API, so they keep working regardless.
- **The data is fictional.** `data/seed.json` is AI-generated demo data. The neighborhoods are real; the businesses, menus and prices are not.
- **Chat history lives in the browser.** It's kept in `localStorage` with a random session id. Clear site data to start over. Run `bun run seed` to reset the database, which also deletes businesses created in the business chat.
- **Localhost only.** There is no auth, so don't expose the server publicly: `/mcp/business` lets anyone write listings.

## Demo media

If the code can't be run any more, the recordings in [docs/media/](docs/media/) show both demos working: `demo-full.mp4`, `demo-tourist.mp4`, `demo-business.mp4`, `demo.gif` and 8 screenshots.
