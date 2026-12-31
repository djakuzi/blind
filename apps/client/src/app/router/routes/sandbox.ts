import type { RouteRecordRaw } from 'vue-router';
import { createLazyRoute } from '@/core/app/route/lazy/routeLazy';
import { KEY_ROUTE } from '../constants/route.const';

export function createSandboxRoute(): RouteRecordRaw {
  const name = KEY_ROUTE.sandbox.index;

  return {
    path: 'sandbox',
    name,
    component: createLazyRoute(name, () => import('@/app/view/sandbox/ViewSandbox.vue')),
    meta: {
      layout: {
        header: { visible: false },
      },
    },
  };
}
