<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAppLanguage } from '@/app/features/locale/composables/useAppLanguage';
import { useLocale } from '@/app/features/locale/composables/useLocale';
import { useSettings } from '@/app/features/settings/composables/useSettings';
import { canShowFullscreenSetting } from '@/app/features/settings/helpers/canShowFullscreenSetting.helper';
import WidgetSettingsInterface from '@/app/features/settings/widgets/WidgetSettingsInterface.vue';
import WidgetSettingsScreen from '@/app/features/settings/widgets/WidgetSettingsScreen.vue';
import WidgetSettingsSound from '@/app/features/settings/widgets/WidgetSettingsSound.vue';
import { useHeaderActions } from '@/app/layouts/composables/common/useHeaderActions';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppSwapTransition from '@/app/shared/components/effects/transition/AppSwapTransition.vue';
import AppCard from '@/app/shared/components/elements/card/AppCard.vue';
import AppSegmentedCard from '@/app/shared/components/ui/control/AppSegmentedCard.vue';
import ViewLayout from '@/app/layouts/components/view/ViewLayout.vue';
import { useDialog } from '@/app/overlay/dialog/composables/useDialog';
import { useLoaderRegistry } from '@/app/overlay/loader/composables/useLoaderRegistry';
import { PlatformRuntime } from '@/core/platform';

const isMobileDevice = PlatformRuntime.isMobileDevice();
const showScreenSection = canShowFullscreenSetting();
const route = useRoute();
const router = useRouter();
const dialog = useDialog();
const loader = useLoaderRegistry();
const locale = useLocale();
const { languages, currentLanguage, setAppLanguage } = useAppLanguage();
const { resetSettings } = useSettings();
const settingsUi = computed(() => locale.value.views.settings.index.ui);
const sectionOptions = computed(() => [
  { value: 'interface', label: settingsUi.value.interface.title },
  { value: 'sound', label: settingsUi.value.sound.title },
  ...(showScreenSection ? [{ value: 'screen', label: settingsUi.value.screen.title }] : []),
]);
const activeSection = computed(() => sectionOptions.value.find(({ value }) => value === route.query.section)?.value ?? 'interface');
const localeLanguageModal = computed(() => locale.value.views.settings.index.modals.changeLanguage);
const localeResetModal = computed(() => locale.value.views.settings.index.modals.reset);
const isLanguagePickerOpen = ref(false);
const isLanguageChangeRunning = ref(false);
const isResetting = ref(false);

type tSettingsOperation =
  | { key: string; state: 'start'; title: string }
  | { key: string; state: 'success' }
  | { key: string; state: 'error'; title: string; retry: () => Promise<void> };

function handleSectionChange(section: string) {
  return router.replace({ query: { ...route.query, section }, hash: route.hash });
}

function handleResetRequest() {
  dialog.confirm({
    title: localeResetModal.value.title,
    description: localeResetModal.value.description,
    yes: { text: settingsUi.value.reset, callback: handleReset },
    no: { text: locale.value.common.actions.cancel },
  });
}

async function handleReset() {
  if (isResetting.value) return;
  isResetting.value = true;

  try {
    await resetSettings();
  } catch (error) {
    console.error('Failed to reset settings:', error);
    dialog.confirm({
      title: localeResetModal.value.retryTitle,
      description: localeResetModal.value.retryDescription,
      yes: { text: locale.value.common.actions.retry, callback: handleReset },
      no: { text: locale.value.common.actions.cancel },
    });
  } finally {
    isResetting.value = false;
  }
}

useHeaderActions(
  computed(() => [
    {
      key: 'reset',
      text: settingsUi.value.reset,
      optionsButton: { disabled: isResetting.value },
      onClick: handleResetRequest,
    },
  ]),
);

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
        { title: locale.value.common.actions.retry, callback: operation.retry },
        { title: locale.value.common.actions.cancel, callback: () => loader.clearScope(scopeKey) },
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
      :inert="isResetting"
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
            :locale="{ settings: locale.settings, ui: settingsUi.interface, languageModal: localeLanguageModal }"
            :languages="languages"
            :current-language="currentLanguage"
            @select-language="handleLanguageChange"
          />
          <WidgetSettingsScreen
            v-else-if="activeSection === 'screen'"
            :stacked="isMobileDevice"
            :locale="{ toggle: locale.common.toggle, ui: settingsUi.screen }"
          />
          <WidgetSettingsSound v-else :stacked="isMobileDevice" :locale="{ toggle: locale.common.toggle, ui: settingsUi.sound }" />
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

.view-settings > .view-settings__panel {
  height: 75rem;
  min-height: 0;
  max-height: 100%;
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
