import { LibBoolean } from '@/core/lib/boolean';
import type { AppConfig, AppMode } from '../types';

export function createAppConfig(mode: AppMode): AppConfig {
  return {
    mode,
    diagnostics: mode === 'dev' && LibBoolean.toValue(import.meta.env.APP_DIAGNOSTICS),
    version: import.meta.env.APP_VERSION,
    state: {
      checkVersion: LibBoolean.toValue(import.meta.env.APP_STATE_CHECK_VERSION),
      checkVersionPrompt: LibBoolean.toValue(import.meta.env.APP_STATE_CHECK_VERSION_PROMPT),
    },
    deepLink: {
      scheme: (import.meta.env.APP_DEEPLINK_SCHEME ?? 'blind').trim() || 'blind',
    },
  };
}
