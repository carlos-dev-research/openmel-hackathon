// Normalized data contract shared by the DB, the tools, the MCP server, the chat agents and the UI.
// Inputs are loose (agents and owners type "$$", "SoBe", "11am-10pm"…); everything stored and
// returned is normalized to the shapes below.
import { z } from "zod";

// ---------- Sections (categories) ----------
export const CATEGORIES = {
  food: { label: "Food", emoji: "🍽️" },
  cafe: { label: "Cafés & Bakeries", emoji: "☕" },
  nightlife: { label: "Bars & Nightlife", emoji: "🍹" },
  shopping: { label: "Shopping", emoji: "🛍️" },
  sights: { label: "Places to Go", emoji: "🎨" },
  outdoors: { label: "Beaches & Outdoors", emoji: "🌴" },
} as const;
export type Category = keyof typeof CATEGORIES;
export const CategoryEnum = z.enum(Object.keys(CATEGORIES) as [Category, ...Category[]]);

const CATEGORY_ALIASES: Record<string, Category> = {
  restaurant: "food", food: "food", eat: "food", dinner: "food", lunch: "food",
  cafe: "cafe", "café": "cafe", coffee: "cafe", bakery: "cafe", cafecito: "cafe",
  bar: "nightlife", nightlife: "nightlife", club: "nightlife", drinks: "nightlife", lounge: "nightlife",
  shop: "shopping", store: "shopping", shopping: "shopping", boutique: "shopping", market: "shopping",
  sights: "sights", attraction: "sights", museum: "sights", gallery: "sights", art: "sights", "places to go": "sights",
  outdoors: "outdoors", beach: "outdoors", park: "outdoors", nature: "outdoors",
};
export function normalizeCategory(input: string): Category {
  const k = input.trim().toLowerCase();
  // Fallback: alias at the start of a word ("coffee shop", "bars"), so "theater" doesn't match "eat".
  const hit = CATEGORY_ALIASES[k] ??
    Object.entries(CATEGORY_ALIASES).find(([a]) => new RegExp(`(^|[^a-z])${a}`).test(k))?.[1];
  if (!hit) throw new Error(`Unknown category "${input}". Use one of: ${Object.keys(CATEGORIES).join(", ")}`);
  return hit;
}

// ---------- Neighborhoods ----------
export const NEIGHBORHOODS = {
  "brickell": "Brickell",
  "downtown": "Downtown",
  "south-beach": "South Beach",
  "wynwood": "Wynwood",
  "design-district": "Design District",
  "little-havana": "Little Havana",
  "coconut-grove": "Coconut Grove",
  "coral-gables": "Coral Gables",
  "key-biscayne": "Key Biscayne",
} as const;
export type Neighborhood = keyof typeof NEIGHBORHOODS;
export const NeighborhoodEnum = z.enum(Object.keys(NEIGHBORHOODS) as [Neighborhood, ...Neighborhood[]]);

const NEIGHBORHOOD_ALIASES: Record<string, Neighborhood> = {
  sobe: "south-beach", "miami beach": "south-beach", "south beach": "south-beach",
  "calle ocho": "little-havana", "little havana": "little-havana",
  "the grove": "coconut-grove", "coconut grove": "coconut-grove",
  "the gables": "coral-gables", "coral gables": "coral-gables",
  "design district": "design-district", "key biscayne": "key-biscayne",
  "downtown miami": "downtown",
};
const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function normalizeNeighborhood(input: string): Neighborhood {
  const k = input.trim().toLowerCase();
  const slug = slugify(k);
  const hit = NEIGHBORHOOD_ALIASES[k] ?? (slug in NEIGHBORHOODS ? (slug as Neighborhood) : undefined) ??
    // Fallback: a known slug inside the input ("Brickell area", "South Beach, Miami").
    (Object.keys(NEIGHBORHOODS) as Neighborhood[]).find((n) => `-${slug}-`.includes(`-${n}-`)) ??
    Object.entries(NEIGHBORHOOD_ALIASES).find(([a]) => `-${slug}-`.includes(`-${slugify(a)}-`))?.[1];
  if (!hit) throw new Error(`Unknown neighborhood "${input}". Use one of: ${Object.values(NEIGHBORHOODS).join(", ")}`);
  return hit;
}

// ---------- Price ----------
/** 1–4, shown as $–$$$$. Accepts 2, "2", "$$", "cheap", "mid-range", "upscale", "luxury". */
export function normalizePrice(input: string | number): 1 | 2 | 3 | 4 {
  if (typeof input === "number") return Math.min(4, Math.max(1, Math.round(input))) as 1 | 2 | 3 | 4;
  const s = input.trim().toLowerCase();
  if (/^\$+$/.test(s)) return Math.min(4, s.length) as 1 | 2 | 3 | 4;
  if (/^\d$/.test(s)) return normalizePrice(Number(s));
  if (/cheap|budget|low|barato|econ|inexpensive|affordable/.test(s)) return 1;
  if (/mid|moderate|medio|medium/.test(s)) return 2;
  if (/upscale|high|fine|caro|expensive|pricey/.test(s)) return 3;
  if (/lux|premium/.test(s)) return 4;
  throw new Error(`Unknown price "${input}". Use 1-4 or $-$$$$`);
}
export const priceLabel = (n: number) => "$".repeat(n);
export const PriceInput = z.union([z.number().int().min(1).max(4), z.string()])
  .describe('1-4 or "$"-"$$$$" (also accepts "cheap", "mid-range", "upscale")');

// ---------- Tags ----------
export const normalizeTags = (tags: string[]) => [...new Set(tags.map(slugify).filter(Boolean))];

// ---------- Hours ----------
export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Day = (typeof DAYS)[number];
/** "HH:MM-HH:MM" (24h; close may be past midnight, e.g. "18:00-02:00") or "closed". */
export const DayHours = z.string().regex(/^(closed|([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d)$/,
  'Use "HH:MM-HH:MM" in 24h time, or "closed"');
export const WeeklyHours = z.object(Object.fromEntries(DAYS.map((d) => [d, DayHours])) as Record<Day, typeof DayHours>)
  .describe('Opening hours per day, e.g. {"mon":"closed","tue":"11:00-22:00",...}');
export type WeeklyHours = z.infer<typeof WeeklyHours>;

// ---------- Daily update vocab ----------
export const AvailabilityEnum = z.enum(["open", "busy", "full", "closed"])
  .describe("open = walk in, busy = short wait, full = no space, closed = closed today");
export const WeatherEnum = z.enum(["sunny", "partly-cloudy", "cloudy", "rain", "storm"]);

// ---------- Miami time ----------
export const TZ = "America/New_York";
export function miamiNow(d = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23",
    }).formatToParts(d).map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
    day: parts.weekday!.toLowerCase().slice(0, 3) as Day,
  };
}
export function isOpenNow(hours: WeeklyHours, now = miamiNow()): boolean {
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const cur = toMin(now.time);
  const today = hours[now.day];
  const yesterday = hours[DAYS[(DAYS.indexOf(now.day) + 6) % 7]!];
  if (today && today !== "closed") {
    const [o, c] = today.split("-").map(toMin) as [number, number];
    if (c > o ? cur >= o && cur < c : cur >= o) return true;
  }
  if (yesterday && yesterday !== "closed") {
    const [o, c] = yesterday.split("-").map(toMin) as [number, number];
    if (c < o && cur < c) return true; // still open from last night
  }
  return false;
}

export { slugify };

// ---------- Output shape (what every read tool / API returns) ----------
export type Place = {
  id: string;                 // slug, e.g. "la-chalaca-miami"
  name: string;
  category: Category;
  category_label: string;
  neighborhood: Neighborhood;
  neighborhood_label: string;
  address: string;
  price_level: number;        // 1-4
  price: string;              // "$$"
  tags: string[];
  description: string;
  hours: WeeklyHours;
  open_now: boolean;
  today: null | {
    date: string;
    dish_of_day: string | null;
    dish_price: number | null;
    availability: z.infer<typeof AvailabilityEnum> | null;
    availability_note: string | null;
    weather: z.infer<typeof WeatherEnum> | null;
    note: string | null;
    updated_at: string;       // Miami local time "YYYY-MM-DD HH:MM"
  };
  menu?: { name: string; description: string; price: number | null }[];
};
