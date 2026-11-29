import type { iSetup } from '@/core/app/setup/lifecycle/setupLifecycle.type';
import { PlatformRuntime } from '@/core/platform';

export function createEnvironmentSetup(): iSetup {
  return {
    key: 'environment',

    preMount() {
      console.group('[Blind] Environment');
      console.table(PlatformRuntime.getEnvironment());
      console.groupEnd();
    },
  };
}
