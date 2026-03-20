import { useState, useEffect, useCallback } from 'react';
import { LIGHTS, type LightAction, type ServiceData } from '../config/lights';
import type { LightsMap } from '../types/lights';

export function useLights() {
  const [states, setStates] = useState<LightsMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      const results = await Promise.allSettled(
        LIGHTS.map((light) =>
          fetch(`/api/lights/${light.entityId}`).then((r) => {
            if (!r.ok) throw new Error(`${r.status}`);
            return r.json() as Promise<{ entityId: string; state: string }>;
          }),
        ),
      );

      const next: LightsMap = {};
      results.forEach((result, idx) => {
        const entityId = LIGHTS[idx]!.entityId;
        if (result.status === 'fulfilled') {
          next[entityId] = result.value;
        } else {
          next[entityId] = { entityId, state: 'unavailable' };
        }
      });
      setStates(next);
      setError(null);
    } catch {
      setError('Could not reach server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const control = useCallback(
    async (entityId: string, action: LightAction, serviceData?: ServiceData) => {
      // Optimistic update — HA processes service calls async, so getState
      // immediately after callService still returns the old state.
      setStates((prev) => {
        const current = prev[entityId]?.state;
        const next =
          action === 'turn_on' ? 'on' :
          action === 'turn_off' ? 'off' :
          current === 'on' ? 'off' : 'on';
        return { ...prev, [entityId]: { entityId, state: next } };
      });

      try {
        const res = await fetch('/api/lights/control', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ entityId, action, ...serviceData }),
        });
        if (!res.ok) throw new Error(`${res.status}`);
      } catch {
        setError('Action failed — check your connection');
        void fetchAll();
      }
    },
    [fetchAll],
  );

  return { states, loading, error, refetch: fetchAll, control };
}
