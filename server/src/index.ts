import 'dotenv/config';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { HTTPException } from 'hono/http-exception';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import lights from './routes/lights.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = new Hono();

app.use('*', logger());

// API routes — mounted before static files so /api/* never falls through to the SPA
app.route('/api/lights', lights);

app.get('/api/health', (c) => c.json({ status: 'ok' }));

app.onError((err, c) => {
  if (err instanceof HTTPException) return err.getResponse();
  console.error('[server] unhandled error:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

// In production, serve the compiled React app and handle SPA fallback
if (process.env.NODE_ENV === 'production') {
  // In the Docker image (or after build), server/dist/ and client/dist/ are siblings under /app
  const staticRoot = join(__dirname, '..', '..', 'client', 'dist');
  app.use('/*', serveStatic({ root: staticRoot }));
  // SPA fallback: any non-API, non-asset route serves index.html
  app.get('/*', (c) => {
    return serveStatic({ path: join(staticRoot, 'index.html') })(c, async () => {});
  });
}

const port = parseInt(process.env.PORT ?? '3000', 10);

serve({ fetch: app.fetch, port }, () => {
  console.log(`[server] running on http://localhost:${port}`);
  console.log(`[server] NODE_ENV: ${process.env.NODE_ENV ?? 'development'}`);
  console.log(`[server] HA host: ${process.env.HA_HOST ?? 'homeassistant.local (default)'}`);
});
