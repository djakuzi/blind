export type AppMode = 'dev' | 'prod';

export interface ApiConfig {
  baseUrl: string;
  api: string;
}

export interface AppConfig {
  mode: AppMode;
  diagnostics: boolean;
  version: string;
}

export interface AppConfigShape {
  app: AppConfig;
  api: ApiConfig;
}
