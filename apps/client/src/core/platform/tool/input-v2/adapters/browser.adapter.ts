import type { iInputV2Adapter } from '../type';

export const BrowserInputV2Adapter: iInputV2Adapter = {
  getCapabilities() {
    const canMatchMedia = typeof globalThis.matchMedia === 'function';

    return {
      value: {
        pointerEvents: typeof globalThis.PointerEvent !== 'undefined',
        touch: {
          maxPoints: typeof globalThis.navigator?.maxTouchPoints === 'number' ? globalThis.navigator.maxTouchPoints : null,
        },
        pointer: {
          fine: canMatchMedia ? globalThis.matchMedia('(any-pointer: fine)').matches : null,
          hover: canMatchMedia ? globalThis.matchMedia('(any-hover: hover)').matches : null,
        },
      },
    };
  },
};
