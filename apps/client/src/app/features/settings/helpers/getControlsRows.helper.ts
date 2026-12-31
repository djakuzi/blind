import { UI_INPUT_ACTION, UI_INPUT_OPTIONS } from '@/app/shared/constants/input/uiInput.const';
import type { tUiInputAction } from '@/app/shared/constants/input/uiInput.const';
import type { Locale } from '@/app/shared/types/locale';
import type { tControlsDevice } from './resolveControlsDevice.helper';

export interface iControlsLocale {
  controls: Locale['controls'];
  menu: Locale['views']['menu']['index']['modals']['controls'];
}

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

function getKeyLabel(code: string, keys: Locale['controls']['keys']) {
  if (code === 'Enter' || code === 'Space' || code === 'Escape') return keys[code];
  return ARROW_SYMBOLS[code] ?? code.replace(/^Key([A-Z])$/, '$1');
}

function getDirectionGroups(codes: string[], keys: Locale['controls']['keys']) {
  const letters = codes.filter((code) => !ARROW_SYMBOLS[code]);
  const arrows = codes.filter((code) => ARROW_SYMBOLS[code]);

  return [letters, arrows].filter((group) => group.length > 0).map((group) => group.map((code) => getKeyLabel(code, keys)));
}

export function getControlsRows(device: tControlsDevice, { controls, menu }: iControlsLocale): iControlsRow[] {
  const { actions, gestures, keys, or } = controls;

  if (device === 'touch') {
    return [
      { action: actions.select, pointer: gestures.tap },
      { action: actions.back, pointer: menu.backButton },
      { action: menu.browse, pointer: menu.swipe },
      { action: menu.confirm, pointer: menu.holdCard },
    ];
  }

  const { activate, close, previous, next, wheel } = UI_INPUT_ACTION;
  const navigation = UI_INPUT_OPTIONS.focus?.navigation;
  const directions = [navigation?.up, navigation?.left, navigation?.down, navigation?.right].flatMap((codes) => codes ?? []);
  const browse = [...getKeyboardCodes(previous), ...getKeyboardCodes(next)];
  const selectKeys = getKeyboardCodes(activate).map((code) => [getKeyLabel(code, keys)]);
  const buttons = getBindings(activate)
    .filter((binding) => binding.source === 'mouse')
    .map((binding) => controls.buttons[binding.control]);
  const selectButton = buttons.join(` ${or} `);
  const canScroll = getBindings(wheel).some((binding) => binding.source === 'wheel');

  return [
    { action: actions.navigate, keys: getDirectionGroups(directions, keys), pointer: gestures.hover },
    { action: actions.select, keys: selectKeys, pointer: selectButton },
    { action: actions.back, keys: getKeyboardCodes(close).map((code) => [getKeyLabel(code, keys)]), pointer: menu.backButton },
    {
      action: menu.browse,
      keys: getDirectionGroups(browse, keys),
      pointer: canScroll ? `${gestures.wheel} ${or} ${menu.drag}` : menu.drag,
    },
    { action: menu.confirm, hint: menu.hold, keys: selectKeys, pointer: selectButton },
  ];
}
