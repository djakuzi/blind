/// <reference types="@capacitor/app" />
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.blind.game',
  appName: 'blind',
  webDir: 'dist',
  ios: {
    preferredContentMode: 'mobile',
  },
  plugins: {
    App: {
      disableBackButtonHandler: true,
    },
    StatusBar: {
      overlaysWebView: true,
      style: 'DEFAULT',
    },
  },
};

export default config;
