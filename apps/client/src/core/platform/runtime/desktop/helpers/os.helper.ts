import type { tAppOS } from '../../type';
import { HelperBridge } from './bridge.helper';

function getDesktopOS(): tAppOS {
  return HelperBridge.getDesktopBridge()?.runtime.platform ?? 'unknown';
}

export const HelperOS = {
  getDesktopOS,
};
