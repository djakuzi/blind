import type { iPlatformActionResult, iPlatformValue } from '../../../type';
import { HelperViewAction } from './action.helper';
import type { iEnterViewFullscreenOptions, iViewSize, tViewFullscreenCallback, tViewOrientation } from '../type';

function getViewportSize(): iPlatformValue<iViewSize> {
  return {
    value: {
      width: typeof window === 'undefined' ? 0 : window.innerWidth,
      height: typeof window === 'undefined' ? 0 : window.innerHeight,
    },
  };
}

async function setOrientation(orientation: tViewOrientation): Promise<iPlatformActionResult> {
  if (typeof screen === 'undefined' || !screen.orientation) {
    return {
      isHandled: false,
    };
  }

  return {
    isHandled: await HelperViewAction.runSafe(async () => {
      if (orientation === 'any') {
        screen.orientation.unlock();
        return;
      }

      await screen.orientation.lock(orientation);
    }),
  };
}

function canFullscreen() {
  return (
    typeof document !== 'undefined' &&
    document.fullscreenEnabled === true &&
    document.fullscreenElement !== undefined &&
    typeof document.documentElement?.requestFullscreen === 'function' &&
    typeof document.exitFullscreen === 'function'
  );
}

function hasFullscreenElement() {
  return typeof document !== 'undefined' && Boolean(document.fullscreenElement);
}

async function isFullscreen() {
  return {
    value: hasFullscreenElement(),
  };
}

function subscribeFullscreen(callback: tViewFullscreenCallback) {
  if (!canFullscreen()) return;

  function handleChange() {
    callback(hasFullscreenElement());
  }

  document.addEventListener('fullscreenchange', handleChange);

  return {
    unsubscribe() {
      document.removeEventListener('fullscreenchange', handleChange);
    },
  };
}

async function enterFullscreen(options: iEnterViewFullscreenOptions): Promise<iPlatformActionResult> {
  if (!canFullscreen()) {
    return {
      isHandled: false,
    };
  }

  if (hasFullscreenElement()) {
    return {
      isHandled: true,
    };
  }

  const target = options.target ?? document.documentElement;

  return {
    isHandled: await HelperViewAction.runSafe(async () => {
      await target.requestFullscreen({
        navigationUI: options.navigation,
      });
    }),
  };
}

async function exitFullscreen(): Promise<iPlatformActionResult> {
  if (typeof document === 'undefined' || typeof document.exitFullscreen !== 'function') {
    return {
      isHandled: false,
    };
  }

  if (!hasFullscreenElement()) {
    return {
      isHandled: true,
    };
  }

  return {
    isHandled: await HelperViewAction.runSafe(() => document.exitFullscreen()),
  };
}

export const HelperBrowserView = {
  getViewportSize,
  setOrientation,
  canFullscreen,
  isFullscreen,
  subscribeFullscreen,
  enterFullscreen,
  exitFullscreen,
};
