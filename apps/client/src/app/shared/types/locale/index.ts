import type { LocaleCommon } from './common';
import type { LocaleConnectionTypes } from './connectionTypes';
import type { LocaleControls } from './controls';
import type { LocaleGame } from './game';
import type { LocaleSettings } from './settings';
import type { LocaleViews } from './views';

export interface Locale {
  common: LocaleCommon;
  controls: LocaleControls;
  settings: LocaleSettings;
  game: LocaleGame;
  connectionTypes: LocaleConnectionTypes;
  views: LocaleViews;
}
