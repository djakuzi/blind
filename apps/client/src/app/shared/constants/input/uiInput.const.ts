import type { iInputContextOptions } from '@/core/input';

export const UI_INPUT_CONTEXT = 'ui';

export const UI_INPUT_LAYER_PRIORITY = {
  loader: 100,
  orientation: 200,
} as const;

export const UI_INPUT_ACTION = {
  activate: 'activate',
  close: 'close',
  previous: 'previous',
  next: 'next',
  wheel: 'wheel',
} as const;

export type tUiInputAction = (typeof UI_INPUT_ACTION)[keyof typeof UI_INPUT_ACTION];

export const UI_INPUT_OPTIONS: iInputContextOptions = {
  bindings: {
    [UI_INPUT_ACTION.activate]: [
      { source: 'keyboard', control: 'Enter' },
      { source: 'keyboard', control: 'Space' },
      { source: 'mouse', control: 'left' },
      { source: 'touch' },
    ],
    [UI_INPUT_ACTION.close]: [{ source: 'keyboard', control: 'Escape' }],
    [UI_INPUT_ACTION.wheel]: [{ source: 'wheel' }],
    [UI_INPUT_ACTION.previous]: [
      { source: 'keyboard', control: 'ArrowLeft' },
      { source: 'keyboard', control: 'KeyA' },
    ],
    [UI_INPUT_ACTION.next]: [
      { source: 'keyboard', control: 'ArrowRight' },
      { source: 'keyboard', control: 'KeyD' },
    ],
  },
  focus: {
    nativeTabNavigation: false,
    navigation: {
      up: ['ArrowUp', 'KeyW'],
      down: ['ArrowDown', 'KeyS'],
      left: ['ArrowLeft', 'KeyA'],
      right: ['ArrowRight', 'KeyD'],
    },
    focusOnHover: true,
    blurOnHoverLeave: true,
    focusOnPress: true,
  },
};
