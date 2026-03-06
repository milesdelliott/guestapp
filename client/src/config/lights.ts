export type LightAction = 'toggle' | 'turn_on' | 'turn_off';

export interface LightConfig {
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
}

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
  },
  {
    id: 'barcart',
    label: 'Bar Cart',
    entityId: 'switch.bar_lamp',
    action: 'toggle',
  },
  {
    id: 'couchtable',
    label: 'Couch Table',
    entityId: 'light.couch_lampx',
    action: 'toggle',
  },
  {
    id: 'orblight',
    label: 'Orb Light',
    entityId: 'light.color_light',
    action: 'toggle',
  },
];
