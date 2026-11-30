// Write tools. Used by the business chat agent and the /mcp/business endpoint.
import { z } from "zod";
import { db, getBusinessRow, toPlace } from "../db";
import {
  AvailabilityEnum, CategoryEnum, DayHours, DAYS, PriceInput, WeatherEnum,
  miamiNow, normalizeCategory, normalizeNeighborhood, normalizePrice, normalizeTags, slugify,
} from "../schema";
import { defineTool } from "./define";
import { getBusiness } from "./tourist";

export const upsertBusiness = defineTool({
  name: "upsert_business",
  description: "Create or update a business listing. To create, give name + category + neighborhood (the id is generated from the name and returned). To update, pass id and only the fields that changed. Hours are merged per day.",
  input: z.object({
    id: z.string().optional().describe("Existing business id (omit to create)"),
    name: z.string().optional(),
    category: z.union([CategoryEnum, z.string()]).optional()
      .describe("food, cafe, nightlife, shopping, sights or outdoors (\"restaurant\" → food)"),
    neighborhood: z.string().optional().describe("e.g. Brickell, South Beach, Wynwood, Little Havana, Coconut Grove"),
    address: z.string().optional(),
    price: PriceInput.optional(),
    tags: z.array(z.string()).optional().describe('Cuisine/vibe, e.g. ["peruvian","seafood","casual"]'),
    description: z.string().optional(),
    hours: z.object(Object.fromEntries(DAYS.map((d) => [d, DayHours.optional()]))).optional()
      .describe('Per day "HH:MM-HH:MM" 24h or "closed", e.g. {"mon":"closed","tue":"11:00-22:00"}'),
  }),
  run: (i) => {
    const existing = i.id ? getBusinessRow(i.id) : null;
    if (i.id && !existing) throw new Error(`No business with id "${i.id}"`);
    if (!existing) {
      if (!i.name || !i.category || !i.neighborhood)
        throw new Error("To create a business, name, category and neighborhood are required");
      let id = slugify(i.name) || "business";
      while (getBusinessRow(id)) id += "-2";
      db.query(`INSERT INTO businesses (id, name, category, neighborhood, address, price_level, tags, description, hours)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
        id, i.name, normalizeCategory(i.category), normalizeNeighborhood(i.neighborhood), i.address ?? "",
        i.price !== undefined ? normalizePrice(i.price) : 2, JSON.stringify(normalizeTags(i.tags ?? [])),
        i.description ?? "", JSON.stringify(i.hours ?? {}),
      );
      return toPlace(getBusinessRow(id)!, true);
    }
    const set: string[] = [];
    const vals: (string | number)[] = [];
    const put = (col: string, v: string | number) => { set.push(`${col} = ?`); vals.push(v); };
    if (i.name) put("name", i.name);
    if (i.category) put("category", normalizeCategory(i.category));
    if (i.neighborhood) put("neighborhood", normalizeNeighborhood(i.neighborhood));
    if (i.address !== undefined) put("address", i.address);
    if (i.price !== undefined) put("price_level", normalizePrice(i.price));
    if (i.tags) put("tags", JSON.stringify(normalizeTags([...JSON.parse(existing.tags), ...i.tags])));
    if (i.description !== undefined) put("description", i.description);
    if (i.hours) put("hours", JSON.stringify({ ...JSON.parse(existing.hours), ...i.hours }));
    if (set.length) {
      db.query(`UPDATE businesses SET ${set.join(", ")}, updated_at = datetime('now') WHERE id = ?`).run(...vals, existing.id);
    }
    return toPlace(getBusinessRow(existing.id)!, true);
  },
});

export const addMenuItems = defineTool({
  name: "add_menu_items",
  description: "Add or update menu items (or products, for shops). Items with the same name are updated.",
  input: z.object({
    business_id: z.string(),
    items: z.array(z.object({
      name: z.string(),
      description: z.string().optional(),
      price: z.number().nonnegative().optional().describe("USD"),
    })).min(1),
  }),
  run: ({ business_id, items }) => {
    if (!getBusinessRow(business_id)) throw new Error(`No business with id "${business_id}"`);
    const stmt = db.query(`INSERT INTO menu_items (business_id, name, description, price) VALUES (?, ?, ?, ?)
      ON CONFLICT(business_id, name) DO UPDATE SET
        description = CASE WHEN excluded.description = '' THEN description ELSE excluded.description END,
        price = COALESCE(excluded.price, price)`);
    db.transaction(() => { for (const it of items) stmt.run(business_id, it.name, it.description ?? "", it.price ?? null); })();
    return toPlace(getBusinessRow(business_id)!, true);
  },
});

export const logUpdate = defineTool({
  name: "log_update",
  description: "Post today's live update for a business (Miami date). Merges with anything already posted today. Tourists and MCP clients see it immediately.",
  input: z.object({
    business_id: z.string(),
    dish_of_day: z.string().optional(),
    dish_price: z.number().nonnegative().optional().describe("USD"),
    availability: AvailabilityEnum.optional(),
    availability_note: z.string().optional().describe('e.g. "6 tables free", "30 min wait"'),
    weather: WeatherEnum.optional(),
    note: z.string().optional().describe('Anything else, e.g. "live salsa at 8pm"'),
  }),
  run: ({ business_id, ...u }) => {
    if (!getBusinessRow(business_id)) throw new Error(`No business with id "${business_id}"`);
    db.query(`INSERT INTO daily_updates (business_id, date, dish_of_day, dish_price, availability, availability_note, weather, note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(business_id, date) DO UPDATE SET
        dish_of_day = COALESCE(excluded.dish_of_day, dish_of_day),
        dish_price = COALESCE(excluded.dish_price, dish_price),
        availability = COALESCE(excluded.availability, availability),
        availability_note = COALESCE(excluded.availability_note, availability_note),
        weather = COALESCE(excluded.weather, weather),
        note = COALESCE(excluded.note, note),
        created_at = datetime('now')`).run(
      business_id, miamiNow().date, u.dish_of_day ?? null, u.dish_price ?? null, u.availability ?? null,
      u.availability_note ?? null, u.weather ?? null, u.note ?? null,
    );
    return toPlace(getBusinessRow(business_id)!, true);
  },
});

export const businessTools = [getBusiness, upsertBusiness, addMenuItems, logUpdate];
