export type AppMode = 'dev' | 'prod';

export interface ApiConfig {
  baseUrl: string;
  api: string;
}

export interface AppDeepLinkConfig {
  scheme: string;
}

export interface AppStateConfig {
  checkVersion: boolean;
  checkVersionPrompt: boolean;
}

export interface AppConfig {
  mode: AppMode;
  diagnostics: boolean;
  version: string;
  state: AppStateConfig;
  deepLink: AppDeepLinkConfig;
}

export interface AppConfigShape {
  app: AppConfig;
  api: ApiConfig;
}
