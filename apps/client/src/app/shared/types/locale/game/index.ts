import type { tGameModeKey } from '@blind/game';
import type { tTextPluralForms } from '@/core/lib/text';

interface iLocaleGameModeLocked {
  title: string;
  description: string;
}

interface iLocaleGameMode {
  description: string;
  locked?: iLocaleGameModeLocked;
}

export interface LocaleGame {
  modes: Record<tGameModeKey, iLocaleGameMode>;
  playerOptions: Record<string, string>;
  format: {
    playerCount: tTextPluralForms;
    rounds: tTextPluralForms;
  };
}
