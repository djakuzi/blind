<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import type { iGameMode } from '@/app/domain/game/models/GameMode.model';
import type { Locale } from '@/app/shared/types/locale';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppPosition from '@/app/shared/components/atoms/layer/AppPosition.vue';
import AppIcon from '@/app/shared/components/elements/media/AppIcon.vue';
import AppImage from '@/app/shared/components/elements/media/AppImage.vue';
import type { PropsAppImage } from '@/app/shared/components/elements/media/AppImage.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppTitle from '@/app/shared/components/elements/typography/AppTitle.vue';
import AppFillAware from '@/app/shared/components/effects/fill/AppFillAware.vue';
import AppOriginLiquidFill from '@/app/shared/components/effects/fill/AppOriginLiquidFill.vue';
import AppHoldMotion from '@/app/shared/components/effects/interaction/AppHoldMotion.vue';
import AppCardHold from '@/app/shared/components/ui/card/AppCardHold.vue';
import { useAppThemeMode } from '@/app/shared/composables/system/useAppThemeMode';
import { LibScheduler } from '@/core/lib/scheduler';

export interface PropsUiCardGameMode {
  mode: iGameMode;
  localeMode?: Locale['game']['modes'][iGameMode['key']];
  active?: boolean;
  disabled?: boolean;
  optionsImage?: Pick<PropsAppImage, 'loading' | 'fetchPriority' | 'shouldLoad'>;
}

const props = withDefaults(defineProps<PropsUiCardGameMode>(), {
  active: false,
  disabled: false,
  optionsImage: undefined,
  localeMode: undefined,
});

const emit = defineEmits<{
  complete: [];
}>();

const { resolvedThemeMode } = useAppThemeMode();

const imageSource = computed(() => props.mode.img[resolvedThemeMode.value]);
const modeDescription = computed(() => props.localeMode?.description ?? '');
const isDisabled = computed(() => props.disabled || props.mode.locked);
const isHovered = ref(false);
const isPointerMoving = ref(false);
const pointerIdleTimer = LibScheduler.createTimeout();
const POINTER_IDLE_DELAY = 90;
const logo = ref<InstanceType<typeof AppHoldMotion> | null>(null);
const logoElement = computed(() => {
  const element = logo.value?.$el;
  return element instanceof HTMLElement ? element : null;
});
const borderColor = computed(() =>
  (props.active && !props.mode.locked) || (!isDisabled.value && isHovered.value) ? 'primary' : 'border-contrast',
);

function handlePointerEnter(event: PointerEvent) {
  isHovered.value = event.pointerType === 'mouse' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function resetPointerMotion() {
  pointerIdleTimer.cancel();
  isPointerMoving.value = false;
}

function handlePointerMove(event: PointerEvent) {
  if (isDisabled.value || event.pointerType !== 'mouse' || event.buttons !== 0) {
    return;
  }

  isPointerMoving.value = true;
  pointerIdleTimer.start(resetPointerMotion, POINTER_IDLE_DELAY);
}

function handlePointerLeave() {
  isHovered.value = false;
  resetPointerMotion();
}

onBeforeUnmount(pointerIdleTimer.cancel);

const imageProps = computed<NonNullable<PropsUiCardGameMode['optionsImage']>>(() => ({
  loading: props.optionsImage?.loading ?? 'lazy',
  fetchPriority: props.optionsImage?.fetchPriority ?? 'low',
  shouldLoad: props.optionsImage?.shouldLoad ?? true,
}));

function handleComplete() {
  if (isDisabled.value) {
    return;
  }

  emit('complete');
}
</script>

<template>
  <AppCardHold
    class="ui-card-game-mode"
    :class="{
      'ui-card-game-mode--active': active && !mode.locked,
      'ui-card-game-mode--locked': mode.locked,
      'ui-card-game-mode--pointer-moving': isPointerMoving && !isDisabled,
    }"
    :disabled="isDisabled"
    width="100%"
    max-width="100%"
    size="big"
    :options-card="{
      backgroundColor: 'surface-primary',
      borderColor,
      borderWidth: 'thick',
      borderRadius: 'xl',
      cornerStyle: 'angular',
      glow: active && !mode.locked,
      overflow: 'hidden',
    }"
    :options-hold="{ initialProgress: 0, input: { focus: active } }"
    :options-liquid-fill="{ color: mode.locked ? 'text-disabled' : 'primary', dropCount: 1 }"
    @pointerenter="handlePointerEnter"
    @pointermove="handlePointerMove"
    @pointerdown="resetPointerMotion"
    @pointerleave="handlePointerLeave"
    @complete="handleComplete"
  >
    <template v-if="!mode.locked" #fill>
      <AppOriginLiquidFill :anchor="logoElement" />
    </template>

    <template #default="{ isHolding, isComplete }">
      <AppFlex
        class="ui-card-game-mode__main"
        direction="column"
        align="center"
        :gap="10"
        :justify="mode.locked ? 'between' : 'space-evenly'"
        width="100%"
      >
        <AppFillAware :color="mode.locked ? 'text-disabled' : 'text-primary'" :filled-color="mode.locked ? 'text-disabled' : 'on-primary'">
          <AppTitle :text="mode.name" tag="h2" color="inherit" font-size="xxl" font-weight="bold" line-height="tight" />
        </AppFillAware>

        <AppHoldMotion v-if="!mode.locked" ref="logo" class="ui-card-game-mode__image" :is-active="isHolding && !isComplete">
          <AppImage :src="imageSource" :alt="mode.name" aspect-ratio="1 / 1" v-bind="imageProps" />
        </AppHoldMotion>

        <AppFillAware
          class="ui-card-game-mode__description"
          :color="mode.locked ? 'text-disabled' : 'text-secondary'"
          :filled-color="mode.locked ? 'text-disabled' : 'on-primary'"
        >
          <AppText
            :text="modeDescription"
            color="inherit"
            font-size="lg"
            line-height="tight"
            font-weight="semibold"
            :uppercase="true"
            :ellipsis="true"
            :max-lines="1"
          />
        </AppFillAware>
      </AppFlex>
    </template>

    <template #overlay>
      <div v-if="mode.locked" class="ui-card-game-mode__locked-overlay" aria-hidden="true" />

      <AppPosition v-if="mode.locked" class="ui-card-game-mode__locked-icon" type="absolute" center="xy" layer="raised">
        <AppIcon group="locked" icon="lock" width="8rem" height="8rem" />
      </AppPosition>
    </template>
  </AppCardHold>
</template>

<style scoped>
.ui-card-game-mode :deep(.app-card-hold) {
  height: 100%;
}

.ui-card-game-mode :deep(.app-card-hold__content) {
  height: 100%;
}

.ui-card-game-mode--pointer-moving,
.ui-card-game-mode--pointer-moving :deep(.app-card-hold) {
  cursor: var(--app-cursor-grab);
}

.ui-card-game-mode__main {
  height: 100%;
  min-width: 0;
  min-height: 0;
  text-align: center;
}

.ui-card-game-mode__description {
  max-width: 100%;
}

.ui-card-game-mode__image {
  flex: 0 1 auto;
  width: 20rem;
  max-width: 30%;
  pointer-events: none;
}

.ui-card-game-mode__locked-overlay {
  position: absolute;
  z-index: 2;
  inset: 0;
  background: color-mix(in srgb, var(--app-color-surface-primary) 48%, transparent);
  backdrop-filter: blur(2px) contrast(1);
  -webkit-backdrop-filter: blur(2px);
  pointer-events: none;
}

.ui-card-game-mode__locked-icon {
  opacity: 0.55;
  pointer-events: none;
}
</style>
