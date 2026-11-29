import { nextTick, watch } from 'vue';
import type { Pinia } from 'pinia';
import { useStaticLocale } from '@/app/features/locale/composables/useStaticLocale';
import { useLoaderStore } from '@/app/stores/loader/loader.store';
import { useSetupLifecycle } from '@/core/app/setup/lifecycle/useSetupLifecycle';
import type { iSetup } from '@/core/app/setup/lifecycle/setupLifecycle.type';
import { LibScheduler } from '@/core/lib/scheduler';

const STARTUP_VIEW_SCOPE_KEY = 'app-setup-startup-view';
const STARTUP_VIEW_RESOURCE_KEY = 'startup-view';
const STARTUP_VIEW_TIMEOUT_MS = 1500;

async function prepareStartupView() {
  await nextTick();

  const frame = LibScheduler.createAnimationFrame();
  const timeout = LibScheduler.createTimeout();

  const images = Array.from(document.querySelectorAll<HTMLImageElement>('#app img:not([loading="lazy"])'));

  const rendered = new Promise<void>((resolve) => {
    frame.request(() => {
      frame.request(() => resolve());
    });
  });

  const deadline = new Promise<void>((resolve) => {
    timeout.start(resolve, STARTUP_VIEW_TIMEOUT_MS);
  });

  try {
    await Promise.race([Promise.allSettled([...images.map((image) => image.decode()), rendered.then(() => document.fonts.ready)]), deadline]);
  } finally {
    frame.cancel();
    timeout.cancel();
  }
}

export function createStartupViewSetup(pinia: Pinia): iSetup {
  const loaderStore = useLoaderStore(pinia);
  const staticLocale = useStaticLocale(['loading'], pinia);
  const { isReady } = useSetupLifecycle();

  return {
    key: 'startupView',

    preMount() {
      loaderStore.registerScope({
        scopeKey: STARTUP_VIEW_SCOPE_KEY,
        title: staticLocale.value.loading.startupView,
        progressMode: 'determinate',
        resources: {
          [STARTUP_VIEW_RESOURCE_KEY]: 'pending',
        },
      });
    },

    postMount: {
      mode: 'background',
      async run() {
        if (!isReady.value) {
          await new Promise<void>((resolve) => {
            const stop = watch(isReady, (ready) => {
              if (ready) {
                stop();
                resolve();
              }
            });
          });
        }

        try {
          await prepareStartupView();
        } finally {
          loaderStore.completeScope(STARTUP_VIEW_SCOPE_KEY);
        }
      },
    },
  };
}
