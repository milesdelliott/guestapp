import type { LightConfig, LightAction } from '../config/lights';
import type { LightState } from '../types/lights';

interface Props {
  light: LightConfig;
  state: LightState | undefined;
  onPress: (entityId: string, action: LightAction, serviceData?: { brightness?: number; rgb_color?: [number, number, number]; color_temp_kelvin?: number }) => void;
}

export function LightButton({ light, state, onPress }: Props) {
  const isOn = state?.state === 'on';
  const isUnavailable = !state || state.state === 'unavailable';
  const action = light.action ?? 'toggle';
  const { brightness, rgb_color, color_temp_kelvin } = light;

  return (
    <button
      className={[
        'light-btn',
        isOn ? 'light-btn--on' : 'light-btn--off',
        isUnavailable ? 'light-btn--unavailable' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={() => onPress(light.entityId, action, { brightness, rgb_color, color_temp_kelvin })}
      disabled={isUnavailable}
      aria-label={`${light.label}: ${state?.state ?? 'unknown'}`}
      aria-pressed={isOn}
    >
      <span className="light-btn__label">{light.label}</span>
      <div className="light-btn__footer">
        <span className="light-btn__indicator">
          {isUnavailable ? '—' : isOn ? '■' : '□'}
        </span>
        <span className="light-btn__status">
          {isUnavailable ? 'n/a' : isOn ? 'on' : 'off'}
        </span>
      </div>
    </button>
  );
}
