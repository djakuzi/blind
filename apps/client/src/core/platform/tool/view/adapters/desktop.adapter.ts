import { HelperBridge } from '../../../runtime/desktop/helpers/bridge.helper';
import { HelperViewAction } from '../helpers/action.helper';
import { HelperBrowserView } from '../helpers/browser.helper';
import type { iViewAdapter } from '../type';

export const DesktopViewAdapter: iViewAdapter = {
  getViewportSize: HelperBrowserView.getViewportSize,
  setOrientation: HelperViewAction.unsupported,
  setStatusBarVisible: HelperViewAction.unsupported,
  setWebViewLimitedByStatusBar: HelperViewAction.unsupported,

  canFullscreen() {
    const view = HelperBridge.getDesktopBridge()?.view;

    return (
      typeof view?.isFullscreen === 'function' && typeof view.enterFullscreen === 'function' && typeof view.exitFullscreen === 'function'
    );
  },

  isFullscreen() {
    return HelperBridge.getCapability('view').isFullscreen();
  },

  enterFullscreen() {
    return HelperBridge.getCapability('view').enterFullscreen();
  },

  exitFullscreen() {
    return HelperBridge.getCapability('view').exitFullscreen();
  },
};
