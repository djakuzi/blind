import { UI_INPUT_ACTION, UI_INPUT_OPTIONS } from '@/app/shared/constants/input/uiInput.const';
import type { tUiInputAction } from '@/app/shared/constants/input/uiInput.const';
import type { Locale } from '@/app/shared/types/locale';
import type { tControlsDevice } from './resolveControlsDevice.helper';

type tControlsLocale = Locale['settings']['controls'];

interface iControlsRow {
  action: string;
  hint?: string;
  keys?: string[][];
  pointer: string;
}

const ARROW_SYMBOLS: Record<string, string> = {
  ArrowUp: '↑',
  ArrowLeft: '←',
  ArrowDown: '↓',
  ArrowRight: '→',
};

function getBindings(action: tUiInputAction) {
  return UI_INPUT_OPTIONS.bindings[action] ?? [];
}

function getKeyboardCodes(action: tUiInputAction) {
  return getBindings(action)
    .filter((binding) => binding.source === 'keyboard')
    .map((binding) => binding.control);
}

function getKeyLabel(code: string, locale: tControlsLocale) {
  if (code === 'Enter' || code === 'Space' || code === 'Escape') return locale.keys[code];
  return ARROW_SYMBOLS[code] ?? code.replace(/^Key([A-Z])$/, '$1');
}

function getDirectionGroups(codes: string[], locale: tControlsLocale) {
  const letters = codes.filter((code) => !ARROW_SYMBOLS[code]);
  const arrows = codes.filter((code) => ARROW_SYMBOLS[code]);

  return [letters, arrows].filter((group) => group.length > 0).map((group) => group.map((code) => getKeyLabel(code, locale)));
}

export function getControlsRows(device: tControlsDevice, locale: tControlsLocale): iControlsRow[] {
  if (device === 'touch') {
    return [
      { action: locale.select, pointer: locale.tap },
      { action: locale.back, pointer: locale.backButton },
      { action: locale.browse, pointer: locale.swipe },
      { action: locale.confirm, pointer: locale.holdCard },
    ];
  }

  const { activate, close, previous, next, wheel } = UI_INPUT_ACTION;
  const navigation = UI_INPUT_OPTIONS.focus?.navigation;
  const directions = [navigation?.up, navigation?.left, navigation?.down, navigation?.right].flatMap((codes) => codes ?? []);
  const browse = [...getKeyboardCodes(previous), ...getKeyboardCodes(next)];
  const selectKeys = getKeyboardCodes(activate).map((code) => [getKeyLabel(code, locale)]);
  const buttons = getBindings(activate)
    .filter((binding) => binding.source === 'mouse')
    .map((binding) => locale.buttons[binding.control]);
  const selectButton = buttons.join(` ${locale.or} `);
  const canScroll = getBindings(wheel).some((binding) => binding.source === 'wheel');

  return [
    { action: locale.navigate, keys: getDirectionGroups(directions, locale), pointer: locale.hover },
    { action: locale.select, keys: selectKeys, pointer: selectButton },
    { action: locale.back, keys: getKeyboardCodes(close).map((code) => [getKeyLabel(code, locale)]), pointer: locale.backButton },
    {
      action: locale.browse,
      keys: getDirectionGroups(browse, locale),
      pointer: canScroll ? `${locale.wheel} ${locale.or} ${locale.drag}` : locale.drag,
    },
    { action: locale.confirm, hint: locale.hold, keys: selectKeys, pointer: selectButton },
  ];
}
