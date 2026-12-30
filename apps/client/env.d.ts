/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly APP_MODE?: 'dev' | 'prod';
  readonly APP_DIAGNOSTICS?: string;
  readonly API_TARGET?: string;
  readonly APP_VERSION: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
