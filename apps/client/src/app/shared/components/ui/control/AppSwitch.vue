<script setup lang="ts">
import type { PropsWidth } from '@/app/shared/types/props/dimensions.props';
import type { PropsBorderRadius } from '@/app/shared/types/props/surface.props';
import type { PropsSizeVariant } from '@/app/shared/types/props/size.props';
import type { PropsDisabled, PropsSelectionFeedback } from '@/app/shared/types/props/interaction.props';
import type { PropsInput } from '@/app/shared/types/props/input.props';
import { computed, ref } from 'vue';
import { useSelectionFeedback } from '@/app/shared/composables/interaction/useSelectionFeedback';
import { useInputOptions } from '@/app/shared/composables/input/useInputOptions';
import { useInputTarget } from '@/app/shared/composables/input/useInputTarget';
import { LibStyle } from '@/core/lib/style';
import { Input } from '@/core/input';

import type { tBaseSizeVariant } from '@/app/shared/styles/contracts/base';
import { resolveColorValue, type tColorValue } from '@/app/shared/styles/contracts/color.contract';
import { resolveRadiusValue, type tRadiusValue } from '@/app/shared/styles/contracts/radius.contract';

export interface PropsAppSwitch extends PropsWidth, PropsBorderRadius, PropsSizeVariant, PropsDisabled, PropsSelectionFeedback, PropsInput {
  modelValue: boolean;
  accessibilityLabel: string;
  thumbBorderRadius?: tRadiusValue;
  activeColor?: tColorValue;
  inactiveColor?: tColorValue;
  thumbColor?: tColorValue;
  borderColor?: tColorValue;
}

const props = withDefaults(defineProps<PropsAppSwitch>(), {
  disabled: false,
  sound: 'sfx.selection.default',
  vibration: true,
  size: 'middle',
  width: undefined,
  maxWidth: '100%',
  borderRadius: 'md',
  thumbBorderRadius: 'md',
  activeColor: 'primary',
  inactiveColor: 'surface-interactive',
  thumbColor: 'on-primary',
  borderColor: 'border-strong',
  input: undefined,
});

const { triggerSelectionFeedback } = useSelectionFeedback(props);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();

const SWITCH_WIDTH_MAP: Record<tBaseSizeVariant, string> = {
  small: '10rem',
  middle: '12rem',
  big: '14rem',
};

const switchWidth = computed(() => LibStyle.toSizeValue(props.width ?? SWITCH_WIDTH_MAP[props.size]));

const switchMaxWidth = computed(() => LibStyle.toSizeValue(props.maxWidth));
const switchBorderRadius = computed(() => resolveRadiusValue(props.borderRadius));
const switchThumbBorderRadius = computed(() => resolveRadiusValue(props.thumbBorderRadius));
const switchActiveColor = computed(() => resolveColorValue(props.activeColor));
const switchInactiveColor = computed(() => resolveColorValue(props.inactiveColor));
const switchThumbColor = computed(() => resolveColorValue(props.thumbColor));
const switchBorderColor = computed(() => resolveColorValue(props.borderColor));

function handleToggle() {
  if (props.disabled) {
    return;
  }

  emit('update:modelValue', !props.modelValue);

  triggerSelectionFeedback();
}

const switchElement = ref<HTMLButtonElement | null>(null);
const { inputFocus, inputAction } = useInputOptions(props);

useInputTarget(switchElement, inputAction, (event) => {
  if (event.phase === 'release') handleToggle();
});
</script>

<template>
  <button
    ref="switchElement"
    v-bind="inputFocus ? { [Input.Attributes.Focus]: '' } : {}"
    class="app-switch"
    :class="{
      'app-switch--active': modelValue,
      'app-switch--disabled': disabled,
    }"
    type="button"
    role="switch"
    :aria-label="accessibilityLabel"
    :aria-checked="modelValue"
    :disabled="disabled"
    @keydown.space.prevent
  >
    <span class="app-switch__thumb-track" aria-hidden="true">
      <span class="app-switch__thumb" />
    </span>
  </button>
</template>

<style scoped>
.app-switch {
  position: relative;
  display: block;
  flex: 0 0 auto;
  width: v-bind(switchWidth);
  max-width: v-bind(switchMaxWidth);
  min-width: 0;
  aspect-ratio: 2 / 1;
  padding: 0;
  border: var(--app-border-width-medium) var(--app-border-style-solid) v-bind(switchBorderColor);
  border-radius: v-bind(switchBorderRadius);
  background: v-bind(switchInactiveColor);
  overflow: hidden;
  cursor: var(--app-cursor-pointer);
  appearance: none;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color var(--app-motion-duration-base) var(--app-motion-ease-default),
    border-color var(--app-motion-duration-base) var(--app-motion-ease-default),
    box-shadow var(--app-motion-duration-base) var(--app-motion-ease-default),
    opacity var(--app-motion-duration-base) var(--app-motion-ease-default);

  &.app-switch--active {
    background: v-bind(switchActiveColor);
  }

  &.app-switch--disabled {
    opacity: 0.5;
    cursor: var(--app-cursor-disabled);
  }

  &:not(.app-switch--disabled):focus {
    outline: none;
    border-color: var(--app-color-primary);
    box-shadow: 0 0 0 var(--app-border-width-medium) color-mix(in srgb, var(--app-color-primary) 20%, transparent);
  }
}

.app-switch__thumb-track {
  position: absolute;
  inset: 0;
  transform: translateX(0);
  pointer-events: none;
  transition: transform var(--app-motion-duration-medium) var(--app-motion-ease-default);
  will-change: transform;
}

.app-switch__thumb {
  position: absolute;
  top: 10%;
  left: 5%;
  width: 40%;
  aspect-ratio: 1;
  border-radius: v-bind(switchThumbBorderRadius);
  background: v-bind(switchThumbColor);
  transition: background-color var(--app-motion-duration-base) var(--app-motion-ease-default);
}

.app-switch--active .app-switch__thumb-track {
  transform: translateX(50%);
}

@media (prefers-reduced-motion: reduce) {
  .app-switch,
  .app-switch__thumb-track,
  .app-switch__thumb {
    transition: none;
  }
}
</style>
