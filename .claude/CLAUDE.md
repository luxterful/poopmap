# Poopmap Neubrunn

## Project overview
A fullscreen interactive map app for tracking poop sightings in Neubrunn, Germany. Built with Nuxt 4, Mapbox GL JS, Tailwind CSS, and SQLite (via Nitro's built-in `node:sqlite`).

## Tech stack
- **Framework**: Nuxt 4 (Vue 3)
- **Map**: Mapbox GL JS v3
- **Styling**: Tailwind CSS
- **Database**: SQLite via `nitro.experimental.database` (stored at `.data/db.sqlite`)
- **Runtime**: Node.js 24 (required for `node:sqlite`)
- **Deployment**: Docker + Traefik reverse proxy with Let's Encrypt

## Project structure
```
app/
  app.vue              # Root layout, renders <NuxtPage />
  pages/
    index.vue          # Main page: fullscreen map, markers, modals, filter
server/
  plugins/
    database.ts        # Creates `poops` table on startup
  api/
    poops.get.ts       # GET /api/poops — list all poops
    poops.post.ts      # POST /api/poops — create poop (multipart: lat, lng, image)
    uploads/
      [filename].get.ts # Serves uploaded images from .data/uploads/
scripts/
  seed.ts              # Seeds 30 demo poops (run with: npx tsx scripts/seed.ts)
```

## Key conventions
- Server API handlers use Nitro's `defineEventHandler` and `useDatabase()`
- Image uploads are stored as files in `.data/uploads/` with UUID filenames
- The database file is `.data/db.sqlite` (NOT `.data/db.sqlite3`)
- Mapbox markers use an inner `<span>` for opacity control because Mapbox resets `opacity: 1` on the outer marker element every render cycle
- Timestamps are stored as UTC strings without timezone suffix; append `"Z"` when parsing on the client

## Commands
- `npm run dev` — start dev server
- `npm run build` — production build
- `npx tsx scripts/seed.ts` — seed demo data
- `npx nuxi typecheck` — run TypeScript checks
- `docker compose up -d` — deploy with Traefik

## Environment variables
- `NUXT_PUBLIC_MAPBOX_TOKEN` — Mapbox access token (required)
- `APP_HOST` — domain for Traefik routing (Docker only)
- `ACME_EMAIL` — Let's Encrypt email (Docker only)
