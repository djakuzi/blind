<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useLocale } from '@/app/features/locale/composables/useLocale';
import { useRenderSandbox } from '@/app/features/sandbox/composables/useRenderSandbox';
import WidgetSandboxRender from '@/app/features/sandbox/widgets/WidgetSandboxRender.vue';
import WidgetSandboxEcs from '@/app/features/sandbox/widgets/WidgetSandboxEcs.vue';
import WidgetSandboxSimulation from '@/app/features/sandbox/widgets/WidgetSandboxSimulation.vue';
import ViewLayout from '@/app/layouts/components/view/ViewLayout.vue';
import { KEY_ROUTE } from '@/app/router/constants/route.const';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppButton from '@/app/shared/components/ui/button/AppButton.vue';
import AppSegmentedControl from '@/app/shared/components/ui/control/AppSegmentedControl.vue';
import AppStatusBlock from '@/app/shared/components/ui/status/AppStatusBlock.vue';

const SECTIONS = ['render', 'physics', 'ecs', 'loop', 'arena'] as const;
const route = useRoute();
const router = useRouter();
const ui = useLocale((locale) => locale.views.sandbox.index.ui);
const offLabel = useLocale((locale) => locale.common.toggle.off);
const { canvas, hasError, present } = useRenderSandbox();
const sections = computed(() => SECTIONS.map((value) => ({ value, label: ui.value.sections[value] })));
const section = computed(() => SECTIONS.find((value) => value === route.query.section) ?? 'render');

function handleSectionChange(value: string) {
  return router.replace({ query: { ...route.query, section: value } });
}
</script>

<template>
  <ViewLayout class="view-sandbox">
    <AppFlex tag="header" align="center" justify="between" :gap="4">
      <AppText :text="ui.title" font-size="xl" font-weight="bold" line-height="heading" :uppercase="true" />
      <AppSegmentedControl
        :model-value="section"
        :options="sections"
        :aria-label="ui.example"
        width="86rem"
        size="big"
        @update:model-value="handleSectionChange"
      />
      <AppButton
        size="small"
        variant="secondary"
        :options-text="{ text: ui.menu }"
        @click="router.replace({ name: KEY_ROUTE.menu.index })"
      />
    </AppFlex>
    <AppStatusBlock v-if="hasError" role="alert" :text="ui.unavailable" variant="error" :uppercase="false" />
    <div v-else class="view-sandbox__body">
      <canvas ref="canvas" class="view-sandbox__canvas" role="img" :aria-label="ui.sections[section]" />
      <aside class="view-sandbox__tools">
        <WidgetSandboxRender
          v-if="section === 'render'"
          :ui="ui.render"
          :shared="ui.shared"
          :example-label="ui.example"
          :off-label="offLabel"
          :present="present"
        />
        <WidgetSandboxEcs v-else-if="section === 'ecs'" :ui="ui.ecs" :shared="ui.shared" :present="present" />
        <WidgetSandboxSimulation v-else :key="section" :mode="section" :ui="ui.simulation" :present="present" />
      </aside>
    </div>
  </ViewLayout>
</template>

<style scoped>
.view-sandbox {
  gap: var(--app-space-6);
  padding: var(--app-padding-6);
}

.view-sandbox__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 54rem;
  grid-template-rows: minmax(0, 1fr);
  flex: 1;
  min-height: 0;
  gap: var(--app-space-6);
}

.view-sandbox__canvas {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  border-radius: var(--app-radius-lg);
}

.view-sandbox__tools {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-6);
  padding: var(--app-padding-6);
  border-radius: var(--app-radius-lg);
  background: var(--app-color-surface-primary);
  overflow: auto;
}
</style>
