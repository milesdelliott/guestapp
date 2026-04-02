export type LightAction = 'toggle' | 'turn_on' | 'turn_off';

export interface ServiceData {
  /** Brightness level 0–255. Only used with action: 'turn_on'. */
  brightness?: number;
  /** RGB color tuple. Only used with action: 'turn_on'. */
  rgb_color?: [number, number, number];
  /** Color temperature in Kelvin (e.g. 2700 warm, 6500 cool). Only used with action: 'turn_on'. */
  color_temp_kelvin?: number;
}

export type LightConfig = {
  /** Unique key used as React key and button identifier */
  id: string;
  /** Display label shown on the button */
  label: string;
  /** Home Assistant entity ID, e.g. "light.bedroom_main" */
  entityId: string;
  /**
   * Action the button performs when pressed.
   * Defaults to 'toggle' if omitted.
   */
  action?: LightAction;
  /** Room/area label used for tab-based filtering. Omit to show only on "All". */
  area?: string;
} & ServiceData

/**
 * Edit this array to configure your light buttons.
 * Order here determines render order on screen.
 */
export const LIGHTS: LightConfig[] = [

  {
    id: 'sunroom',
    label: 'Sunroom',
    entityId: 'switch.sunroom_lamp',
    action: 'toggle',
    area: 'Sunroom',
  },
  {
    id: 'barcart',
    label: 'Bar Cart',
    entityId: 'switch.bar_lamp',
    action: 'toggle',
    area: 'Living Room',
  },
  {
    id: 'couchtable',
    label: 'Couch Table',
    entityId: 'light.couch_lampx',
    action: 'toggle',
    area: 'Living Room',
  },
  {
    id: 'orblight',
    label: 'Orb Light',
    entityId: 'light.color_light',
    action: 'toggle',
    area: 'Living Room',
  },
  {
    id: 'nursery_floor_lamp',
    label: 'Floor Lamp',
    entityId: 'light.nursery_floor_lamp',
    action: 'toggle',
    area: 'Nursery',
    rgb_color: [255, 0, 0],
  },
  {
    id: 'nursery_dresser_lamp',
    label: 'Dresser Lamp',
    entityId: 'switch.nursery_dresser_lamp',
    action: 'toggle',
    area: 'Nursery',
  },
];
