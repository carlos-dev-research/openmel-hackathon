import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import {
  CATEGORIES, NEIGHBORHOODS, isOpenNow, miamiNow, priceLabel,
  type Category, type Neighborhood, type Place, type WeeklyHours,
} from "./schema";

mkdirSync("data", { recursive: true });
export const db = new Database(process.env.DB_PATH ?? "data/miami.db", { create: true });
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS businesses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  price_level INTEGER NOT NULL DEFAULT 2,
  tags TEXT NOT NULL DEFAULT '[]',
  description TEXT NOT NULL DEFAULT '',
  hours TEXT NOT NULL,
  lat REAL, lng REAL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS menu_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price REAL,
  UNIQUE (business_id, name)
);
CREATE TABLE IF NOT EXISTS daily_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  dish_of_day TEXT, dish_price REAL,
  availability TEXT, availability_note TEXT,
  weather TEXT, note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (business_id, date)
);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL DEFAULT 'tourist',
  profile_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;
db.exec(SCHEMA);

// ---------- Row → normalized Place ----------
type BizRow = {
  id: string; name: string; category: Category; neighborhood: Neighborhood; address: string;
  price_level: number; tags: string; description: string; hours: string;
};
type UpdateRow = {
  date: string; dish_of_day: string | null; dish_price: number | null; availability: any;
  availability_note: string | null; weather: any; note: string | null; created_at: string;
};

const todayStmt = db.query<UpdateRow, [string, string]>(
  "SELECT * FROM daily_updates WHERE business_id = ? AND date = ?",
);
const menuStmt = db.query<{ name: string; description: string; price: number | null }, [string]>(
  "SELECT name, description, price FROM menu_items WHERE business_id = ? ORDER BY id",
);

/** SQLite datetime('now') is UTC "YYYY-MM-DD HH:MM:SS" → Miami local "YYYY-MM-DD HH:MM". */
const miamiTimestamp = (utc: string) => {
  const m = miamiNow(new Date(utc.replace(" ", "T") + "Z"));
  return `${m.date} ${m.time}`;
};

export function toPlace(row: BizRow, withMenu = false): Place {
  const now = miamiNow();
  const hours = JSON.parse(row.hours) as WeeklyHours;
  const u = todayStmt.get(row.id, now.date);
  const place: Place = {
    id: row.id,
    name: row.name,
    category: row.category,
    category_label: CATEGORIES[row.category]?.label ?? row.category,
    neighborhood: row.neighborhood,
    neighborhood_label: NEIGHBORHOODS[row.neighborhood] ?? row.neighborhood,
    address: row.address,
    price_level: row.price_level,
    price: priceLabel(row.price_level),
    tags: JSON.parse(row.tags),
    description: row.description,
    hours,
    // A live availability update from the owner today beats the regular hours.
    open_now: u?.availability ? u.availability !== "closed" : isOpenNow(hours, now),
    today: u
      ? {
          date: u.date, dish_of_day: u.dish_of_day, dish_price: u.dish_price,
          availability: u.availability, availability_note: u.availability_note,
          weather: u.weather, note: u.note, updated_at: miamiTimestamp(u.created_at),
        }
      : null,
  };
  if (withMenu) place.menu = menuStmt.all(row.id);
  return place;
}

export const getBusinessRow = (id: string) =>
  db.query<BizRow, [string]>("SELECT * FROM businesses WHERE id = ?").get(id);
