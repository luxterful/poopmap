import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export default defineEventHandler(async (event) => {
  const parts = await readMultipartFormData(event)
  if (!parts) {
    throw createError({ statusCode: 400, statusMessage: 'Multipart form data required' })
  }

  let lat: number | undefined
  let lng: number | undefined
  let imageData: Buffer | undefined
  let imageMime = ''

  for (const part of parts) {
    if (part.name === 'lat') lat = Number(part.data.toString())
    else if (part.name === 'lng') lng = Number(part.data.toString())
    else if (part.name === 'image') {
      imageData = part.data
      imageMime = part.type || ''
    }
  }

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid lat/lng' })
  }
  if (!imageData || !imageMime.startsWith('image/')) {
    throw createError({ statusCode: 400, statusMessage: 'Image is required' })
  }

  const ext = imageMime.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg'
  const filename = `${randomUUID()}.${ext}`

  const uploadDir = join(process.cwd(), '.data', 'uploads')
  await mkdir(uploadDir, { recursive: true })
  await writeFile(join(uploadDir, filename), imageData)

  const db = useDatabase()
  const result = await db.sql`INSERT INTO poops (lat, lng, image) VALUES (${lat}, ${lng}, ${filename})`
  const id = Number(result.lastInsertRowid)

  const { rows } = await db.sql`SELECT created_at FROM poops WHERE id = ${id}`
  const created_at = (rows?.[0] as Record<string, unknown>)?.created_at as string
  return { id, lat, lng, image: filename, created_at }
})
