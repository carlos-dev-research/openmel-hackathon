// Read tools (plus save_profile). Exposed on /mcp and used by the tourist chat agent.
import { z } from "zod";
import { db, getBusinessRow, toPlace } from "../db";
import {
  CATEGORIES, CategoryEnum, NEIGHBORHOODS, TZ, miamiNow, normalizeCategory, normalizeNeighborhood, normalizePrice, PriceInput,
} from "../schema";
import { defineTool } from "./define";

const NeighborhoodInput = z.string()
  .describe(`Neighborhood name or slug: ${Object.values(NEIGHBORHOODS).join(", ")}`);

export const listSections = defineTool({
  name: "list_sections",
  description: "List the guide's sections (categories such as Food, Places to Go, Nightlife) with how many places each has, plus the supported neighborhoods.",
  input: z.object({}),
  run: () => {
    const counts = Object.fromEntries(
      db.query<{ category: string; n: number }, []>(
        "SELECT category, COUNT(*) n FROM businesses GROUP BY category").all().map((r) => [r.category, r.n]),
    );
    return {
      sections: Object.entries(CATEGORIES).map(([id, c]) => ({ id, ...c, count: counts[id] ?? 0 })),
      neighborhoods: Object.entries(NEIGHBORHOODS).map(([id, label]) => ({ id, label })),
    };
  },
});

export const getProfile = (session_id: string) => {
  const row = db.query<{ profile_json: string }, [string]>(
    "SELECT profile_json FROM sessions WHERE id = ?").get(session_id);
  return row ? JSON.parse(row.profile_json) : {};
};

export const getContext = defineTool({
  name: "get_context",
  description: "Current Miami context: local date/time/day of week (America/New_York), today's weather as logged by local businesses, and the tourist's saved profile (if a session_id is given). Call this first.",
  input: z.object({ session_id: z.string().optional().describe("Tourist session id, if known") }),
  run: ({ session_id }) => {
    const now = miamiNow();
    const weather = db.query<{ weather: string; n: number }, [string]>(
      `SELECT weather, COUNT(*) n FROM daily_updates WHERE date = ? AND weather IS NOT NULL
       GROUP BY weather ORDER BY MAX(created_at) DESC, n DESC LIMIT 1`).get(now.date)?.weather ?? "unknown";
    return {
      now: { ...now, timezone: TZ },
      weather,
      profile: session_id ? getProfile(session_id) : null,
    };
  },
});

export const searchPlaces = defineTool({
  name: "search_places",
  description: "Search Miami places (restaurants, cafés, bars, shops, sights, beaches). All filters optional. `query` matches name, description, tags, menu items and today's dish of the day. Results include open_now and today's update (dish of the day, availability).",
  input: z.object({
    category: z.union([CategoryEnum, z.string()]).optional()
      .describe("Section: food, cafe, nightlife, shopping, sights, outdoors (\"restaurant\" → food)"),
    neighborhood: NeighborhoodInput.optional(),
    query: z.string().optional().describe('Free text, e.g. "cuban", "rooftop", "ceviche"'),
    price_max: PriceInput.optional(),
    open_now: z.boolean().optional().describe("Only places open right now"),
    limit: z.number().int().min(1).max(30).optional(),
  }),
  run: ({ category, neighborhood, query, price_max, open_now, limit }) => {
    const where: string[] = [];
    const params: (string | number)[] = [];
    if (category) { where.push("b.category = ?"); params.push(normalizeCategory(category)); }
    if (neighborhood) { where.push("b.neighborhood = ?"); params.push(normalizeNeighborhood(neighborhood)); }
    if (price_max !== undefined) { where.push("b.price_level <= ?"); params.push(normalizePrice(price_max)); }
    if (query) {
      const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      for (const t of terms) {
        where.push(`(lower(b.name || ' ' || b.description || ' ' || b.tags) LIKE ?
          OR EXISTS (SELECT 1 FROM menu_items m WHERE m.business_id = b.id AND lower(m.name || ' ' || m.description) LIKE ?)
          OR EXISTS (SELECT 1 FROM daily_updates d WHERE d.business_id = b.id AND d.date = ? AND lower(d.dish_of_day) LIKE ?))`);
        params.push(`%${t}%`, `%${t}%`, miamiNow().date, `%${t}%`);
      }
    }
    const rows = db.query<any, any[]>(
      `SELECT b.* FROM businesses b ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY b.name`,
    ).all(...params);
    let places = rows.map((r) => toPlace(r));
    if (open_now) places = places.filter((p) => p.open_now);
    return { count: places.length, places: places.slice(0, limit ?? 12) };
  },
});

export const getSpecials = defineTool({
  name: "get_specials",
  description: "Today's dish of the day and live availability from local businesses (live data owners post during the day). Use for questions like 'who has ceviche today?'.",
  input: z.object({
    query: z.string().optional().describe('Filter dish/place, e.g. "ceviche"'),
    neighborhood: NeighborhoodInput.optional(),
  }),
  run: ({ query, neighborhood }) => {
    const date = miamiNow().date;
    const params: string[] = [date];
    let sql = `SELECT b.* FROM businesses b JOIN daily_updates d ON d.business_id = b.id
               WHERE d.date = ? AND d.dish_of_day IS NOT NULL`;
    if (query) { sql += " AND lower(d.dish_of_day || ' ' || b.name || ' ' || b.tags) LIKE ?"; params.push(`%${query.toLowerCase()}%`); }
    if (neighborhood) { sql += " AND b.neighborhood = ?"; params.push(normalizeNeighborhood(neighborhood)); }
    const places = db.query<any, string[]>(sql + " ORDER BY d.created_at DESC").all(...params).map((r) => toPlace(r));
    return { date, count: places.length, places };
  },
});

export const getBusiness = defineTool({
  name: "get_business",
  description: "Full details for one place by id: hours, menu, tags, today's update.",
  input: z.object({ id: z.string() }),
  run: ({ id }) => {
    const row = getBusinessRow(id);
    if (!row) throw new Error(`No business with id "${id}"`);
    return toPlace(row, true);
  },
});

export const Profile = z.object({
  language: z.enum(["en", "es"]).optional(),
  budget: z.enum(["budget", "mid-range", "upscale"]).optional(),
  group: z.string().optional().describe('e.g. "couple", "family with kids", "solo"'),
  staying_in: z.string().optional().describe("Neighborhood they are staying in"),
  interests: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

export const saveProfile = defineTool({
  name: "save_profile",
  description: "Remember the tourist's preferences for this session (merged with what is already saved). Save whenever you learn budget, group, language, where they stay or interests.",
  input: z.object({ session_id: z.string(), profile: Profile }),
  run: ({ session_id, profile }) => {
    const merged = { ...getProfile(session_id), ...profile };
    db.query(`INSERT INTO sessions (id, role, profile_json) VALUES (?, 'tourist', ?)
              ON CONFLICT(id) DO UPDATE SET profile_json = excluded.profile_json, updated_at = datetime('now')`)
      .run(session_id, JSON.stringify(merged));
    return { saved: true, profile: merged };
  },
});

/** Exposed on the public /mcp endpoint. */
export const touristMcpTools = [listSections, getContext, searchPlaces, getSpecials, getBusiness];
/** Used by the in-app tourist chat. */
export const touristAgentTools = [getContext, searchPlaces, getSpecials, getBusiness, saveProfile];
