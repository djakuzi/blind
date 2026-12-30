<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAppLanguage } from '@/app/features/locale/composables/useAppLanguage';
import { useLocale } from '@/app/features/locale/composables/useLocale';
import WidgetSettingsInterface from '@/app/features/settings/widgets/WidgetSettingsInterface.vue';
import WidgetSettingsSound from '@/app/features/settings/widgets/WidgetSettingsSound.vue';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppSwapTransition from '@/app/shared/components/effects/transition/AppSwapTransition.vue';
import AppCard from '@/app/shared/components/elements/card/AppCard.vue';
import AppSegmentedCard from '@/app/shared/components/ui/control/AppSegmentedCard.vue';
import ViewLayout from '@/app/layouts/components/view/ViewLayout.vue';
import { useLoaderRegistry } from '@/app/overlay/loader/composables/useLoaderRegistry';
import { PlatformRuntime } from '@/core/platform';

const isMobileDevice = PlatformRuntime.isMobileDevice();
const route = useRoute();
const router = useRouter();
const loader = useLoaderRegistry();
const locale = useLocale();
const { languages, currentLanguage, setAppLanguage } = useAppLanguage();
const settingsUi = computed(() => locale.value.views.settings.index.ui);
const sectionOptions = computed(() => [
  { value: 'interface', label: settingsUi.value.interface },
  { value: 'sound', label: settingsUi.value.sound },
]);
const activeSection = computed(() => sectionOptions.value.find(({ value }) => value === route.query.section)?.value ?? 'interface');
const localeLanguageModal = computed(() => locale.value.views.settings.index.modals.changeLanguage);
const isLanguagePickerOpen = ref(false);
const isLanguageChangeRunning = ref(false);

type tSettingsOperation =
  | { key: string; state: 'start'; title: string }
  | { key: string; state: 'success' }
  | { key: string; state: 'error'; title: string; retryTitle: string; cancelTitle: string; retry: () => Promise<void> };

function handleSectionChange(section: string) {
  return router.replace({ query: { ...route.query, section }, hash: route.hash });
}

function handleOperation(operation: tSettingsOperation) {
  const scopeKey = `settings-${operation.key}`;
  const resource = { scopeKey, resourceKey: operation.key };

  if (operation.state === 'start') {
    loader.registerScope({
      scopeKey,
      title: operation.title,
      progressMode: 'indeterminate',
      resources: { [operation.key]: 'pending' },
    });
    return;
  }

  if (operation.state === 'success') {
    loader.setResourceLoaded(resource);
    return;
  }

  loader.setResourceError({
    ...resource,
    error: {
      title: operation.title,
      actions: [
        { title: operation.retryTitle, callback: operation.retry },
        { title: operation.cancelTitle, callback: () => loader.clearScope(scopeKey) },
      ],
    },
  });
}

async function handleLanguageChange(code: string) {
  if (isLanguageChangeRunning.value) return;
  isLanguageChangeRunning.value = true;
  handleOperation({ key: 'language', state: 'start', title: localeLanguageModal.value.loading });

  try {
    await setAppLanguage(code);
    isLanguagePickerOpen.value = false;
    handleOperation({ key: 'language', state: 'success' });
  } catch {
    handleOperation({
      key: 'language',
      state: 'error',
      title: localeLanguageModal.value.loadError,
      retryTitle: localeLanguageModal.value.retry,
      cancelTitle: localeLanguageModal.value.cancel,
      retry: () => handleLanguageChange(code),
    });
  } finally {
    isLanguageChangeRunning.value = false;
  }
}
</script>

<template>
  <ViewLayout class="view-settings" align="center" justify="center" padding="none" overflow="auto">
    <AppCard
      class="view-settings__panel"
      tag="section"
      width="140rem"
      :padding-x="8"
      :padding-y="8"
      corner-style="angular"
      background-color="surface-primary"
      border-radius="xl"
    >
      <AppFlex class="view-settings__columns" :gap="10">
        <AppSegmentedCard
          :model-value="activeSection"
          class="view-settings__sections"
          :aria-label="settingsUi.accessibilityLabel"
          :options="sectionOptions"
          direction="column"
          item-align="start"
          :item-bordered="false"
          :options-text="{ fontWeight: 'medium' }"
          size="big"
          :gap="4"
          :padding-y="6"
          width="100%"
          @update:model-value="handleSectionChange"
        />
        <AppSwapTransition class="view-settings__content" :transition-key="activeSection">
          <WidgetSettingsInterface
            v-if="activeSection === 'interface'"
            v-model:language-picker-open="isLanguagePickerOpen"
            :stacked="isMobileDevice"
            :locale="{ settings: locale.settings, ui: settingsUi, languageModal: localeLanguageModal }"
            :languages="languages"
            :current-language="currentLanguage"
            @select-language="handleLanguageChange"
          />
          <WidgetSettingsSound v-else :stacked="isMobileDevice" :locale="{ settings: locale.settings, ui: settingsUi }" />
        </AppSwapTransition>
      </AppFlex>
    </AppCard>
  </ViewLayout>
</template>

<style scoped>
.view-settings {
  position: relative;
  scrollbar-gutter: stable;
}

.view-settings__panel {
  flex: 0 1 75rem;
  min-height: 0;
  margin-inline: auto;
}

.view-settings__columns {
  height: 100%;
}

.view-settings__sections {
  flex: 0 0 26%;
  align-self: flex-start;
}

.view-settings__content {
  flex: 1 1 0;
  padding-inline-start: var(--app-padding-8);
  border-inline-start: var(--app-border-width-thin) var(--app-border-style-solid) var(--app-color-border-default);
}
</style>
