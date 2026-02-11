export default defineNitroPlugin(async () => {
  const db = useDatabase()
  await db.sql`CREATE TABLE IF NOT EXISTS poops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    image TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  )`
})
