// Recreates data/miami.db from data/seed.json. Daily updates are written for *today* (Miami time),
// so the demo works on any day.
import { db, SCHEMA } from "../src/db";
import { CategoryEnum, NeighborhoodEnum, WeeklyHours, miamiNow, normalizeTags } from "../src/schema";

const seed = await Bun.file("data/seed.json").json();
const today = miamiNow().date;

db.exec("DROP TABLE IF EXISTS daily_updates; DROP TABLE IF EXISTS menu_items; DROP TABLE IF EXISTS businesses; DROP TABLE IF EXISTS sessions;");
db.exec(SCHEMA);

const insBiz = db.query(`INSERT INTO businesses (id, name, category, neighborhood, address, price_level, tags, description, hours, lat, lng)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
const insMenu = db.query("INSERT INTO menu_items (business_id, name, description, price) VALUES (?, ?, ?, ?)");
const insUpd = db.query(`INSERT INTO daily_updates (business_id, date, dish_of_day, dish_price, availability, availability_note, weather, note)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);

db.transaction(() => {
  for (const b of seed.businesses) {
    insBiz.run(b.id, b.name, CategoryEnum.parse(b.category), NeighborhoodEnum.parse(b.neighborhood), b.address,
      b.price_level, JSON.stringify(normalizeTags(b.tags)), b.description, JSON.stringify(WeeklyHours.parse(b.hours)),
      b.lat ?? null, b.lng ?? null);
    for (const m of b.menu ?? []) insMenu.run(b.id, m.name, m.description ?? "", m.price ?? null);
    const t = b.today;
    if (t) insUpd.run(b.id, today, t.dish_of_day ?? null, t.dish_price ?? null, t.availability ?? null,
      t.availability_note ?? null, t.weather ?? null, t.note ?? null);
  }
})();

console.log(`Seeded ${seed.businesses.length} businesses for ${today}`);
