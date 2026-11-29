import type { tElectronPlatform } from '../../../../../../electron/type';
import type { tAppOS } from '../../type';

export type tDesktopAppPlatform = Extract<tAppOS, tElectronPlatform>;
