import { createRouter, createWebHashHistory, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { setupRouteLazyRunner } from '@/core/app/route/lazy/routeLazy.runner';
import { PlatformRuntime } from '@/core/platform';
import { KEY_ROUTE } from './constants/route.const';
import { routeGame } from './routes/game';
import { routeMenu } from './routes/menu';
import { routeSettings } from './routes/settings';
import { routeLobby } from './routes/lobby';
import LayoutRoot from '@/app/layouts/LayoutRoot.vue';
import LayoutBase from '@/app/layouts/LayoutBase.vue';

export const rootRoute: RouteRecordRaw = {
  path: '/',
  component: LayoutRoot,
  children: [
    {
      path: '',
      redirect: {
        name: KEY_ROUTE.menu.index,
      },
      component: LayoutBase,
      children: [routeMenu, routeLobby, routeGame, routeSettings],
    },
  ],
};

const router = createRouter({
  history: PlatformRuntime.isDesktop() ? createWebHashHistory() : createWebHistory(import.meta.env.BASE_URL),
  routes: [rootRoute],
});

let isRoutePreloadStarted = false;

export function startRoutePreload() {
  if (isRoutePreloadStarted) {
    return;
  }

  isRoutePreloadStarted = true;
  setupRouteLazyRunner(router);
}

export default router;
