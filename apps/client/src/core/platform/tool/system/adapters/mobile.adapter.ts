import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { PlatformRuntime } from '../../../runtime';
import { Device } from '@capacitor/device';
import { TextZoom } from '@capacitor/text-zoom';
import { HelperBrowserSystem } from '../helpers/browser.helper';
import type { iSystemAdapter } from '../type';

export const MobileSystemAdapter: iSystemAdapter = {
  async getLanguage() {
    const { value } = await Device.getLanguageTag();

    return value;
  },

  async getScale() {
    try {
      const { value } = await TextZoom.getPreferred();

      return value;
    } catch {
      return null;
    }
  },

  prefersDarkTheme: HelperBrowserSystem.prefersDarkTheme,

  async setThemeSource() {
    return {
      isHandled: false,
    };
  },

  canExitApp() {
    return PlatformRuntime.getPlatform() === 'android' && Capacitor.isPluginAvailable('App');
  },

  async exitApp() {
    if (!MobileSystemAdapter.canExitApp()) {
      return {
        isHandled: false,
      };
    }

    await App.exitApp();

    return {
      isHandled: true,
    };
  },
};
