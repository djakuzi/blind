<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import { ToolSystem } from '@/core/platform';
import { useLocale } from '@/app/features/locale/composables/useLocale';
import { useDialog } from '@/app/overlay/dialog/composables/useDialog';
import { useInputLayer } from '@/app/shared/composables/input/useInputLayer';
import { useAudio } from '@/app/shared/composables/audio/useAudio';
import { UI_INPUT_ACTION } from '@/app/shared/constants/input/uiInput.const';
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
const { layer: inputLayer } = useInputLayer(layoutElement);

const router = useRouter();
const route = useRoute();
const screenKey = computed(() => route.name ?? route.path);
const headerActionsKey = ref<string | symbol | undefined>(screenKey.value);

const { play } = useAudio();
const { hasLayoutHeader, hasLayoutBack, hasLayoutExit } = useLayoutHeader();
const dialog = useDialog();
const commonLocale = useLocale((locale) => locale.common);
const { hasLayoutVersion } = useLayoutVersion();
const { layoutPadding, layoutPaddingHorizontal, layoutPaddingVertical } = useLayoutPadding();

const layoutStyle = computed(() => ({
  '--cp-layout-padding': layoutPadding.value,
  '--cp-layout-padding-horizontal': layoutPaddingHorizontal.value,
  '--cp-layout-padding-vertical': layoutPaddingVertical.value,
}));

watch(
  screenKey,
  () => {
    headerActionsKey.value = undefined;
  },
  { flush: 'pre' },
);

function handleScreenBeforeEnter() {
  headerActionsKey.value = screenKey.value;
}

function handleBack() {
  if (!hasLayoutBack.value) return;

  play('sfx.navigation.back');
  router.back();
}

function handleExit() {
  if (!hasLayoutExit.value || !ToolSystem.canExitApp()) return;

  dialog.confirm({
    title: commonLocale.value.navigation.exitConfirmTitle,
    yes: {
      text: commonLocale.value.navigation.exit,
      callback: async () => {
        try {
          await ToolSystem.exitApp();
        } catch (error) {
          console.error('Failed to exit application:', error);
        }
      },
    },
    no: { text: commonLocale.value.actions.cancel },
  });
}

function handleClose() {
  if (hasLayoutExit.value) {
    handleExit();
    return;
  }

  if (hasLayoutBack.value) handleBack();
}

watch(inputLayer, (layer, _previous, onCleanup) => {
  if (!layer) return;

  const subscription = layer.subscribe(UI_INPUT_ACTION.close, (event) => {
    if (event.phase === 'press') handleClose();
  });
  onCleanup(() => subscription.unsubscribe());
});
</script>

<template>
  <main ref="layoutElement" class="layout" :style="layoutStyle">
    <AppLayoutBackground />

    <AppTransitionHeader :show="hasLayoutHeader">
      <WidgetLayoutHeader :actions-key="headerActionsKey" @exit="handleExit" @back="handleBack" />
    </AppTransitionHeader>

    <RouterView v-slot="{ Component, route }">
      <AppTransitionScreen @before-enter="handleScreenBeforeEnter">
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
