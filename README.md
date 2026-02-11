# Poopmap Neubrunn

A fullscreen interactive map app for Neubrunn, Germany. Place poop markers on the map with photos — all persisted in SQLite.

## Features

- Fullscreen Mapbox GL map centered on Neubrunn
- Add poops via centered pin placement flow
- Photo upload required for each poop
- View existing poops with image and timestamp
- Mobile-responsive with bottom-sheet modals and safe area support
- SQLite database via Nitro's built-in `node:sqlite`

## Setup

```bash
npm install
```

Create a `.env` file with your [Mapbox access token](https://account.mapbox.com/):

```
NUXT_PUBLIC_MAPBOX_TOKEN=pk.your_token_here
```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production

```bash
npm run build
npm run preview
```
