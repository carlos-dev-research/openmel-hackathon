# DEMO.md: demo scripts (acceptance test)

Setup: `bun run seed && bun run dev`, then open http://localhost:3000.

---

## Demo 1: Tourist 🏖️

**Goal:** show a context-aware recommendation powered by live business data.

1. On `/`, click **I'm a Tourist**.
2. Type: **"Hi! I'm staying in Brickell with my partner, mid-range budget. Where should we go for dinner tonight?"**
   - Expected: the agent calls `get_context` (time and weather) and `search_places`, then returns 2–3 dinner spots with neighborhood, price and why each fits ("it's 7pm and raining, so here's something indoors nearby…").
   - It also calls `save_profile` (couple, mid-range, Brickell).
3. Type: **"Which place has ceviche as the dish of the day?"**
   - Expected: the agent calls `get_specials({query: "ceviche"})` and names the restaurant(s) with today's ceviche, plus price and availability.
4. *(Optional, shows session memory)* Type: **"Something cheaper?"** The agent remembers Brickell, the couple, and dinner.
5. *(Optional, Spanish)* Type: **"¿Y para mañana en la mañana un cafecito?"** The agent answers in Spanish.

**Pass:** the ceviche answer comes from SQLite data (dish of the day), not something the model made up.

---

## Demo 2: Business 🍽️

**Goal:** show an owner going from nothing to live on the MCP through a single chat.

1. On `/`, click **I'm a Business**.
2. Type: **"Hi, I own a small Peruvian restaurant and want to be listed."**
   - Expected: the agent asks **one question at a time**: name, neighborhood, hours, price range, a few signature dishes.
   - Sample answers: *"La Chalaca Miami"*, *"Little Havana"*, *"11am to 10pm, closed Tuesdays"*, *"$$"*, *"Lomo saltado, ají de gallina, leche de tigre"*.
   - As it goes, it calls `upsert_business` and `add_menu_items`. The **"Your MCP listing"** panel fills in.
3. The agent asks about today. Type: **"Today's special is ceviche mixto, we have 6 tables free, it's sunny."**
   - Expected: the agent calls `log_update` (dish of day, availability, weather) and confirms: "You're live: tourists asking for ceviche today will see you."
4. **Close the loop:** open `/tourist` in another tab and ask **"Who has ceviche today?"** The new restaurant appears.

**Pass:** the business created in step 2 is returned by the tourist chat **and** by the `/mcp` `get_specials` tool.

---

## Bonus: any agent can use it

```bash
claude mcp add --transport http miami-guide http://localhost:3000/mcp
```
Then, in Claude Code: *"Using miami-guide, where can I get ceviche today?"*
