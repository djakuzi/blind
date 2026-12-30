import { LibBoolean } from '@/core/lib/boolean';
import type { AppConfig, AppMode } from '../types';

export function createAppConfig(mode: AppMode): AppConfig {
  return {
    mode,
    diagnostics: mode === 'dev' && LibBoolean.toValue(import.meta.env.APP_DIAGNOSTICS),
    version: import.meta.env.APP_VERSION,
  };
}
