import { HelperBridge } from '../../../runtime/desktop/helpers/bridge.helper';
import { HelperBrowserSystem } from '../helpers/browser.helper';
import type { iSystemAdapter } from '../type';

export const DesktopSystemAdapter: iSystemAdapter = {
  async getLanguage() {
    const { value } = await HelperBridge.getCapability('system').getLanguage();

    return value;
  },

  async getScale() {
    const { value } = await HelperBridge.getCapability('system').getScale();

    return value;
  },

  prefersDarkTheme: HelperBrowserSystem.prefersDarkTheme,

  async setThemeSource(themeSource) {
    await HelperBridge.getCapability('system').setThemeSource(themeSource);

    return {
      isHandled: true,
    };
  },

  canExitApp() {
    return typeof HelperBridge.getDesktopBridge()?.system?.exitApp === 'function';
  },

  async exitApp() {
    if (!DesktopSystemAdapter.canExitApp()) {
      return {
        isHandled: false,
      };
    }

    await HelperBridge.getCapability('system').exitApp();

    return {
      isHandled: true,
    };
  },
};
