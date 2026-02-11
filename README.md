# Poopmap Neubrunn

A fullscreen interactive map app for Neubrunn, Germany. Place poop markers on the map with photos — all persisted in SQLite.

## Features

- Fullscreen Mapbox GL map centered on Neubrunn
- Add poops via centered pin placement flow with automatic geolocation
- Photo upload required for each poop
- View existing poops with image and timestamp
- Poops fade with age (opacity decreases over time, hidden after filter cutoff)
- Configurable day filter (1, 3, 5, 7, 10, 14, 20, 30 days or all)
- Mobile-responsive with bottom-sheet modals and safe area support
- SQLite database via Nitro's built-in `node:sqlite`

## Setup

```bash
npm install
```

Create a `.env` file:

```
NUXT_PUBLIC_MAPBOX_TOKEN=pk.your_token_here
```

Get a Mapbox token at [account.mapbox.com](https://account.mapbox.com/).

## Development

```bash
npm run dev
```

### Seed demo data

```bash
npx tsx scripts/seed.ts
```

Inserts 30 demo poops spread around Neubrunn with dates going back 30 days.

## Production (Docker)

Create a `.env` file on the server:

```
NUXT_PUBLIC_MAPBOX_TOKEN=pk.your_token_here
APP_HOST=poopmap.luxterful.eu
ACME_EMAIL=you@example.com
```

| Variable | Description |
|---|---|
| `NUXT_PUBLIC_MAPBOX_TOKEN` | Mapbox GL access token |
| `APP_HOST` | Domain for Traefik routing and TLS |
| `ACME_EMAIL` | Email for Let's Encrypt certificate registration |

Deploy with Docker Compose:

```bash
docker compose up -d
```

This starts Traefik as a reverse proxy with automatic HTTPS via Let's Encrypt and the Nuxt app behind it. The SQLite database and uploaded images are persisted in a Docker volume.
