import type { iInputContextOptions } from '@/core/input';

export const UI_INPUT_CONTEXT = 'ui';

export const UI_INPUT_LAYER_PRIORITY = {
  loader: 100,
} as const;

export const UI_INPUT_ACTION = {
  activate: 'activate',
  close: 'close',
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
  },
  focus: {
    navigation: {
      up: ['ArrowUp', 'KeyW'],
      down: ['ArrowDown', 'KeyS'],
      left: ['ArrowLeft', 'KeyA'],
      right: ['ArrowRight', 'KeyD'],
    },
    focusOnHover: true,
    focusOnPress: true,
  },
};
