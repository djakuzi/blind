import type { Pinia } from 'pinia';
import { createAudioSetup } from './interface/audio.setup';
import { createGameModesSetup } from './interface/gameModes.setup';
import { createInputSetup } from './interface/input.setup';
import { createLanguageSetup } from './interface/language.setup';
import { createScaleSetup } from './interface/scale.setup';
import { createStartupViewSetup } from './interface/startupView.setup';
import { createThemeSetup } from './interface/theme.setup';
import { createEnvironmentSetup } from './platform/environment.setup';
import { createViewSetup } from './platform/view.setup';

export function createAppSetupRegistry(pinia: Pinia) {
  return [
    ...(import.meta.env.APP_MODE === 'debug' ? [createEnvironmentSetup()] : []),
    createViewSetup(),
    createInputSetup(),
    createThemeSetup(pinia),
    createScaleSetup(pinia),
    createLanguageSetup(pinia),
    createAudioSetup(pinia),
    createGameModesSetup(pinia),
    createStartupViewSetup(pinia),
  ];
}
