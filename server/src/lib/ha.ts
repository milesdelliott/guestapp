const HA_BASE = `http://${process.env.HA_HOST ?? 'homeassistant.local'}:8123`;
const HA_TOKEN = process.env.HA_TOKEN ?? '';

if (!HA_TOKEN) {
  console.warn('[ha] WARNING: HA_TOKEN is not set - requests to HA will fail.');
}

function haHeaders(): HeadersInit {
  return {
    Authorization: `Bearer ${HA_TOKEN}`,
    'Content-Type': 'application/json',
  };
}

export interface HaState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

export interface ServiceData {
  brightness?: number;
  rgb_color?: [number, number, number];
  color_temp_kelvin?: number;
}

export async function getState(entityId: string): Promise<HaState> {
  const res = await fetch(`${HA_BASE}/api/states/${entityId}`, {
    headers: haHeaders(),
  });
  if (!res.ok) {
    throw new Error(`HA getState failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<HaState>;
}

export async function callService(
  service: 'toggle' | 'turn_on' | 'turn_off',
  entityId: string,
  serviceData?: ServiceData,
): Promise<void> {
  const domain = entityId.split('.')[0];
  const res = await fetch(`${HA_BASE}/api/services/${domain}/${service}`, {
    method: 'POST',
    headers: haHeaders(),
    body: JSON.stringify({ entity_id: entityId, ...serviceData }),
  });
  if (!res.ok) {
    throw new Error(`HA callService(${service}) failed: ${res.status} ${res.statusText}`);
  }
}
