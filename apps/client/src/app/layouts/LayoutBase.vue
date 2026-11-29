<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterView } from 'vue-router';
import { ToolSystem } from '@/core/platform';
import { useLocale } from '@/app/features/locale/composables/useLocale';
import { useDialog } from '@/app/overlay/dialog/composables/useDialog';
import { useInputLayer } from '@/app/shared/composables/input/useInputLayer';
import AppLayoutBackground from '@/app/layouts/components/background/AppLayoutBackground.vue';
import AppTransitionHeader from '@/app/layouts/components/transition/AppTransitionHeader.vue';
import AppTransitionScreen from '@/app/layouts/components/transition/AppTransitionScreen.vue';
import WidgetLayoutHeader from '@/app/layouts/components/widgets/WidgetLayoutHeader.vue';
import { useLayoutHeader } from '@/app/layouts/composables/common/useLayoutHeader';
import { provideHeaderActions } from '@/app/layouts/composables/common/useHeaderActions';
import { useLayoutPadding } from '@/app/layouts/composables/common/useLayoutPadding';
import { useLayoutVersion } from '@/app/layouts/composables/common/useLayoutVersion';
import AppPosition from '@/app/shared/components/atoms/layer/AppPosition.vue';
import AppVersion from '@/app/shared/components/ui/version/AppVersion.vue';

provideHeaderActions();

const layoutElement = ref<HTMLElement | null>(null);
useInputLayer(layoutElement);

const { hasLayoutHeader } = useLayoutHeader();
const dialog = useDialog();
const navigationLocale = useLocale((locale) => locale.common.navigation);
const { hasLayoutVersion } = useLayoutVersion();
const { layoutPadding, layoutPaddingHorizontal, layoutPaddingVertical } = useLayoutPadding();

const layoutStyle = computed(() => ({
  '--cp-layout-padding': layoutPadding.value,
  '--cp-layout-padding-horizontal': layoutPaddingHorizontal.value,
  '--cp-layout-padding-vertical': layoutPaddingVertical.value,
}));

function handleExit() {
  if (!ToolSystem.canExitApp()) return;

  dialog.confirm({
    title: navigationLocale.value.exitConfirmTitle,
    yes: {
      callback: async () => {
        try {
          await ToolSystem.exitApp();
        } catch (error) {
          console.error('Failed to exit application:', error);
        }
      },
    },
    no: {},
  });
}
</script>

<template>
  <main ref="layoutElement" class="layout" :style="layoutStyle">
    <AppLayoutBackground />

    <AppTransitionHeader :show="hasLayoutHeader">
      <WidgetLayoutHeader @exit="handleExit" />
    </AppTransitionHeader>

    <RouterView v-slot="{ Component, route }">
      <AppTransitionScreen>
        <component :is="Component" :key="route.name ?? route.path" />
      </AppTransitionScreen>
    </RouterView>

    <AppPosition
      v-if="hasLayoutVersion"
      type="absolute"
      :position="{
        right: 'vertical',
        bottom: 'vertical',
      }"
    >
      <AppVersion size="big" />
    </AppPosition>
  </main>
</template>

<style scoped>
.layout {
  position: relative;
  isolation: isolate;
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
  min-height: 100dvh;
  max-height: 100dvh;
  padding: var(--cp-layout-padding);
  background: var(--app-color-background);
  overflow: hidden;
}
</style>
