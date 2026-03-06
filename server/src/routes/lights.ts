import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { getState, callService } from '../lib/ha.js';

const router = new Hono();

const controlSchema = z.object({
  entityId: z
    .string()
    .min(1)
    .regex(/^(light|switch)\./, 'entityId must be a light or switch entity (e.g. light.bedroom_main, switch.sunroom_lamp)'),
  action: z.enum(['toggle', 'turn_on', 'turn_off']),
});

/**
 * GET /api/lights/:entityId
 * Returns current on/off state of a single HA light entity.
 */
router.get('/:entityId{.+}', async (c) => {
  const entityId = c.req.param('entityId');
  try {
    const haState = await getState(entityId);
    return c.json({ entityId: haState.entity_id, state: haState.state });
  } catch (err) {
    console.error('[lights] getState error:', err);
    throw new HTTPException(502, { message: 'Failed to fetch state from Home Assistant' });
  }
});

/**
 * POST /api/lights/control
 * Proxies a light service call to HA.
 * Body: { entityId: "light.x", action: "toggle" | "turn_on" | "turn_off" }
 */
router.post('/control', zValidator('json', controlSchema), async (c) => {
  const { entityId, action } = c.req.valid('json');
  try {
    await callService(action, entityId);
    const newState = await getState(entityId);
    return c.json({ entityId: newState.entity_id, state: newState.state });
  } catch (err) {
    console.error('[lights] callService error:', err);
    throw new HTTPException(502, { message: 'Failed to control light via Home Assistant' });
  }
});

export default router;
