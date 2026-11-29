import { createApiConfig } from './configs/api';
import { createAppConfig } from './configs/app';
import type { AppConfigShape } from './types';

export class Config implements AppConfigShape {
  readonly app;
  readonly api;

  constructor() {
    const mode = import.meta.env.APP_MODE;

    if (mode !== 'dev' && mode !== 'prod') {
      throw new Error('APP_MODE must be dev or prod');
    }

    if (mode !== import.meta.env.MODE) {
      throw new Error('APP_MODE must match the Vite mode');
    }

    this.app = createAppConfig(mode);
    this.api = createApiConfig();
  }
}

export const config = new Config();
