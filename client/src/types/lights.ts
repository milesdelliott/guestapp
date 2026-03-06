export interface LightState {
  entityId: string;
  state: 'on' | 'off' | 'unavailable' | string;
}

export interface LightsMap {
  [entityId: string]: LightState;
}
