<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useLocale } from '@/app/features/locale/composables/useLocale';
import { useRenderSandbox } from '@/app/features/sandbox/composables/useRenderSandbox';
import { CAMERAS, EXAMPLES } from '@/app/features/sandbox/examples/primitives';
import ViewLayout from '@/app/layouts/components/view/ViewLayout.vue';
import { KEY_ROUTE } from '@/app/router/constants/route.const';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppButton from '@/app/shared/components/ui/button/AppButton.vue';
import AppSegmentedControl from '@/app/shared/components/ui/control/AppSegmentedControl.vue';
import AppStatusBlock from '@/app/shared/components/ui/status/AppStatusBlock.vue';

const router = useRouter();
const ui = useLocale((locale) => locale.views.sandbox.index.ui);
const { canvas, example, camera, isEmpty, hasError } = useRenderSandbox();
const examples = computed(() => EXAMPLES.map((value) => ({ value, label: ui.value[value] })));
const cameras = computed(() => CAMERAS.map((value) => ({ value, label: ui.value[value] })));
</script>

<template>
  <ViewLayout class="view-sandbox">
    <AppFlex tag="header" align="center" justify="between" :gap="4">
      <AppText :text="ui.title" font-size="xl" font-weight="bold" line-height="heading" :uppercase="true" />
      <AppButton
        size="small"
        variant="secondary"
        :options-text="{ text: ui.menu }"
        @click="router.replace({ name: KEY_ROUTE.menu.index })"
      />
    </AppFlex>

    <AppStatusBlock v-if="hasError" role="alert" :text="ui.unavailable" variant="error" :uppercase="false" />
    <template v-else>
      <canvas ref="canvas" class="view-sandbox__canvas" role="img" :aria-hidden="isEmpty" :aria-label="ui[example]" />
      <AppFlex align="center" justify="between" wrap="wrap" :gap="4">
        <AppSegmentedControl v-model="example" :options="examples" :aria-label="ui.example" size="big" :disabled="isEmpty" />
        <AppSegmentedControl v-model="camera" :options="cameras" :aria-label="ui.camera" size="big" :disabled="isEmpty" />
        <AppButton size="small" :options-text="{ text: isEmpty ? ui.restore : ui.clear }" @click="isEmpty = !isEmpty" />
      </AppFlex>
    </template>
  </ViewLayout>
</template>

<style scoped>
.view-sandbox {
  gap: var(--app-space-6);
  padding: var(--app-padding-6);
}

.view-sandbox__canvas {
  flex: 1 1 0;
  width: 100%;
  min-height: 0;
  border-radius: var(--app-radius-lg);
}
</style>
