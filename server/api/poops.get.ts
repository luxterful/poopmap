export default defineEventHandler(async () => {
  const db = useDatabase()
  const { rows } = await db.sql`SELECT * FROM poops ORDER BY created_at DESC`
  return rows
})
