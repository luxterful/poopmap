import { DatabaseSync } from "node:sqlite";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

const CENTER_LAT = 49.73102260229567;
const CENTER_LNG = 9.672210416618325;
const SPREAD = 0.008; // ~800m radius
const COUNT = 30;

const dbDir = join(import.meta.dirname!, "..", ".data");
const uploadDir = join(dbDir, "uploads");
mkdirSync(uploadDir, { recursive: true });

const db = new DatabaseSync(join(dbDir, "db.sqlite"));

db.exec(`CREATE TABLE IF NOT EXISTS poops (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  image TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
)`);

const insert = db.prepare(
  "INSERT INTO poops (lat, lng, image, created_at) VALUES (?, ?, ?, ?)",
);

// Generate a tiny 1x1 brown PNG as placeholder image
function makePlaceholderPng(): Buffer {
  // Minimal valid PNG: 1x1 pixel, RGB #8B4513 (saddle brown)
  return Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );
}

const png = makePlaceholderPng();

for (let i = 0; i < COUNT; i++) {
  const lat = CENTER_LAT + (Math.random() - 0.5) * 2 * SPREAD;
  const lng = CENTER_LNG + (Math.random() - 0.5) * 2 * SPREAD;

  const filename = `${randomUUID()}.png`;
  writeFileSync(join(uploadDir, filename), png);

  // One per day: index 0 = today, index 1 = yesterday, etc.
  const date = new Date();
  date.setDate(date.getDate() - i);
  const timestamp = date.toISOString().replace("T", " ").replace("Z", "").split(".")[0];

  insert.run(lat, lng, filename, timestamp);
}

db.close();
console.log(`Seeded ${COUNT} demo poops around Neubrunn.`);
