import type { LocaleViewMenu } from './menu';
import type { LocaleViewLobby } from './lobby';
import type { LocaleViewSettings } from './settings';
import type { LocaleViewSandbox } from './sandbox';

export interface LocaleViews {
  menu: LocaleViewMenu;
  lobby: LocaleViewLobby;
  settings: LocaleViewSettings;
  sandbox: LocaleViewSandbox;
}
