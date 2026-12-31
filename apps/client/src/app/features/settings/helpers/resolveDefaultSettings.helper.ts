import { resolveNearestAppScalePresetMode } from '@/app/shared/styles/contracts/appScale.contract';
import { ToolSystem } from '@/core/platform';
import { SETTINGS_DEFAULTS } from '../constants/settingsDefaults.const';

export async function resolveDefaultAppScaleMode() {
  const { value } = await ToolSystem.getSystemScale();

  return resolveNearestAppScalePresetMode(value);
}

export async function resolveDefaultSettings() {
  return {
    ...SETTINGS_DEFAULTS,
    appScaleMode: await resolveDefaultAppScaleMode(),
  };
}
