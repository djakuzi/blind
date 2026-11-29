import { Capacitor } from '@capacitor/core';
import type { tAppOS } from '../../type';

function getMobileOS(): tAppOS {
  const platform = Capacitor.getPlatform();

  return platform === 'android' || platform === 'ios' ? platform : 'unknown';
}

export const HelperOS = {
  getMobileOS,
};
