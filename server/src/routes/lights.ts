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
  brightness: z.number().int().min(0).max(255).optional(),
  rgb_color: z.tuple([z.number(), z.number(), z.number()]).optional(),
  color_temp_kelvin: z.number().int().positive().optional(),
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
  const { entityId, action, brightness, rgb_color, color_temp_kelvin } = c.req.valid('json');
  const serviceData = { brightness, rgb_color, color_temp_kelvin };
  try {
    await callService(action, entityId, serviceData);
    const newState = await getState(entityId);
    return c.json({ entityId: newState.entity_id, state: newState.state });
  } catch (err) {
    console.error('[lights] callService error:', err);
    throw new HTTPException(502, { message: 'Failed to control light via Home Assistant' });
  }
});

export default router;
