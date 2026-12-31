<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useLocale } from '@/app/features/locale/composables/useLocale';
import WidgetGameModeLocked from '@/app/features/matchSetup/widgets/WidgetGameModeLocked.vue';
import WidgetMatchOptions from '@/app/features/matchSetup/widgets/WidgetMatchOptions.vue';
import type { iWidgetMatchOptionsSelection } from '@/app/features/matchSetup/widgets/WidgetMatchOptions.vue';
import WidgetSliderGameMode from '@/app/features/matchSetup/widgets/WidgetSliderGameMode.vue';
import type { iWidgetSliderGameModeSelection } from '@/app/features/matchSetup/widgets/WidgetSliderGameMode.vue';
import { useCreateLobby } from '@/app/features/lobby/composables/useCreateLobby';
import { usePreGame } from '@/app/features/preGame/composables/usePreGame';
import { resolveControlsDevice } from '@/app/features/settings/helpers/resolveControlsDevice.helper';
import WidgetSettingsControls from '@/app/features/settings/widgets/WidgetSettingsControls.vue';
import { useHeaderActions } from '@/app/layouts/composables/common/useHeaderActions';
import { useSessionJoinOverlay } from '@/app/features/lobby/composables/useSessionJoinOverlay';
import { useOnlineEntryOverlay } from '@/app/features/lobby/composables/useOnlineEntryOverlay';
import ViewLayout from '@/app/layouts/components/view/ViewLayout.vue';
import UiContainer from '@/app/layouts/components/containers/UiContainer.vue';
import { KEY_ROUTE } from '@/app/router/constants/route.const';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppPosition from '@/app/shared/components/atoms/layer/AppPosition.vue';
import AppSwapTransition from '@/app/shared/components/effects/transition/AppSwapTransition.vue';
import AppTitle from '@/app/shared/components/elements/typography/AppTitle.vue';
import AppModal from '@/app/shared/components/interaction/overlay/AppModal.vue';
import AppButton from '@/app/shared/components/ui/button/AppButton.vue';
import { useGameModeStore } from '@/app/stores/gameMode/gameMode.store';
import type { iInputTargetEvent } from '@/core/input';

const router = useRouter();
const gameModeStore = useGameModeStore();
const { mode, players, connection, setSelection, flushSelection } = usePreGame();

const activeModeIndex = ref(0);
const isControlsOpen = ref(false);
const controlsDevice = ref(resolveControlsDevice());

const activeMode = computed(() => gameModeStore.modes[activeModeIndex.value] ?? null);
const optionsMeasureMode = computed(() => gameModeStore.modes.find((gameMode) => !gameMode.locked) ?? null);
const { open: openSessionJoin } = useSessionJoinOverlay();
const { open: openOnlineEntry } = useOnlineEntryOverlay();
const { createLobby } = useCreateLobby();
const menuLocale = useLocale((locale) => locale.views.menu.index.ui);
const controlsLocale = useLocale((locale) => ({
  controls: locale.controls,
  menu: locale.views.menu.index.modals.controls,
}));
const controlsCloseLabel = useLocale((locale) => locale.common.actions.close);
const gameLocale = useLocale((locale) => locale.game);
const localeConnection = useLocale((locale) => locale.connectionTypes);

function handleModeSelect(selection: iWidgetSliderGameModeSelection) {
  setSelection({
    mode: selection.value,
  });
}

function handleOptionSelect(selection: iWidgetMatchOptionsSelection) {
  if (selection.key === 'players') {
    setSelection({
      players: selection.value,
    });
    return;
  }

  if (selection.key === 'connection') {
    setSelection({
      connection: selection.value,
    });
    return;
  }
}

async function handleModeComplete() {
  await flushSelection();

  if (!mode.value || !players.value || !connection.value) {
    return;
  }

  if (connection.value === 'ONLINE') {
    openOnlineEntry();
    return;
  }

  await createLobby({ mode: mode.value, players: players.value, connection: connection.value });
}

function handleControls(event?: iInputTargetEvent) {
  controlsDevice.value = resolveControlsDevice(event?.input.source);
  isControlsOpen.value = true;
}

function handleSettings() {
  router.push({ name: KEY_ROUTE.settings.index });
}

watch(
  mode,
  (modeKey) => {
    if (!modeKey) {
      return;
    }

    const modeIndex = gameModeStore.modes.findIndex((gameMode) => gameMode.key === modeKey);

    if (modeIndex >= 0 && activeModeIndex.value !== modeIndex) {
      activeModeIndex.value = modeIndex;
    }
  },
  { immediate: true },
);

useHeaderActions(
  computed(() => [
    {
      key: 'controls',
      text: menuLocale.value.header.controls,
      onClick: handleControls,
    },
    {
      key: 'connection',
      text: menuLocale.value.header.connection,
      onClick: openSessionJoin,
    },
    {
      key: 'settings',
      text: menuLocale.value.header.settings,
      icon: {
        group: 'settings',
        icon: 'settings',
      },
      onClick: handleSettings,
    },
  ]),
);
</script>

<template>
  <ViewLayout class="view-menu" align="center" padding="none" overflow="visible">
    <AppFlex class="view-menu__slider-area" align="center" justify="center" width="100%">
      <AppPosition class="view-menu__slider" type="relative" width="100%">
        <UiContainer bleed="horizontal">
          <WidgetSliderGameMode
            v-model="activeModeIndex"
            :locale="{ matchSetup: menuLocale.matchSetup, modes: gameLocale.modes }"
            @select="handleModeSelect"
            @complete="handleModeComplete"
          />
        </UiContainer>

        <AppPosition type="absolute" width="100%" :position="{ top: 'calc(100% + var(--app-space-24))' }">
          <AppSwapTransition :transition-key="activeMode?.locked ? 'locked' : 'locked-empty'">
            <WidgetGameModeLocked v-if="activeMode?.locked" :mode="activeMode" :locale-mode="gameLocale.modes[activeMode.key]" />
          </AppSwapTransition>
        </AppPosition>
      </AppPosition>
    </AppFlex>

    <AppPosition class="view-menu__options-area" type="relative" width="100%">
      <WidgetMatchOptions
        v-if="optionsMeasureMode"
        class="view-menu__options-measure"
        :mode="optionsMeasureMode"
        :locale="{ matchSetup: menuLocale.matchSetup, players: gameLocale.playerOptions, connection: localeConnection }"
        aria-hidden="true"
        inert
      />

      <AppPosition class="view-menu__state-slot" type="absolute" :position="{ top: 0, right: 0, bottom: 0, left: 0 }">
        <AppSwapTransition :transition-key="activeMode && !activeMode.locked ? 'options' : 'options-empty'">
          <WidgetMatchOptions
            v-if="activeMode && !activeMode.locked"
            :mode="activeMode"
            :locale="{ matchSetup: menuLocale.matchSetup, players: gameLocale.playerOptions, connection: localeConnection }"
            :players="players"
            :connection="connection"
            @select="handleOptionSelect"
          />
        </AppSwapTransition>
      </AppPosition>
    </AppPosition>

    <AppModal
      v-model="isControlsOpen"
      :aria-label="menuLocale.header.controls"
      :max-width="controlsDevice === 'touch' ? '80rem' : '108rem'"
    >
      <template #header>
        <AppTitle :text="menuLocale.header.controls" tag="h2" font-size="xl" color="text-primary" />
      </template>

      <WidgetSettingsControls :device="controlsDevice" :locale="controlsLocale" />

      <template #footer>
        <AppFlex justify="center">
          <AppButton size="small" :options-text="{ text: controlsCloseLabel }" @click="isControlsOpen = false" />
        </AppFlex>
      </template>
    </AppModal>
  </ViewLayout>
</template>

<style scoped>
.view-menu__slider-area {
  flex: 1 1 auto;
  min-height: 0;
}

.view-menu__slider {
  min-width: 0;
}

.view-menu__options-area {
  flex: 0 0 auto;
  min-width: 0;
}

.view-menu__state-slot {
  min-width: 0;
}

.view-menu__options-measure {
  visibility: hidden;
}
</style>
