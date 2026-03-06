# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Setup
cp .env.example .env   # fill in HA_HOST and HA_TOKEN

# Development (runs both servers concurrently)
npm run dev            # Hono on :3000, Vite on :5173

# Build
npm run build          # tsc + vite build (client), then tsc (server)

# Type checking
npm run typecheck      # checks both workspaces

# Production
npm start              # starts Hono server only (requires prior build)

# Docker
docker compose up --build
```

There are no tests in this project.

## Architecture

npm workspaces monorepo with two packages: `client/` (React PWA) and `server/` (Hono API).

**Data flow:**
1. `client/src/config/lights.ts` — static list of `LightConfig` objects (entity IDs + labels). Edit this to add/remove light buttons.
2. `client/src/hooks/useLights.ts` — fetches all entity states in parallel on mount; applies optimistic updates on control actions (HA is async, so real state isn't immediately readable after a service call).
3. `server/src/routes/lights.ts` — two endpoints: `GET /api/lights/:entityId` and `POST /api/lights/control`. Validates requests with Zod (entityId must match `light.` or `switch.`).
4. `server/src/lib/ha.ts` — thin wrapper around the HA REST API. `HA_TOKEN` lives here and is never sent to the client.

**Dev vs. production:**
- In dev, Vite proxies `/api/*` to `:3000`. The service worker is disabled to avoid caching interference.
- In production, the single Hono process serves both the API and the compiled React static files from `client/dist/`. The service worker caches the app shell; `/api/*` is `NetworkOnly`.

**Environment variables** (`.env` at repo root, loaded by `dotenv/config` in `server/src/index.ts`):
- `HA_HOST` — IP or hostname of Home Assistant (no protocol, no port)
- `HA_TOKEN` — long-lived access token
- `PORT` — defaults to 3000
- `NODE_ENV` — set to `production` for static file serving
