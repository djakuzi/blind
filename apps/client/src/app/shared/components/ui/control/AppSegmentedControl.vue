<script setup lang="ts">
import type { PropsWidth } from '@/app/shared/types/props/dimensions.props';
import type { PropsPadding } from '@/app/shared/types/props/spacing.props';
import type { PropsBorderRadius } from '@/app/shared/types/props/surface.props';
import type { PropsSizeVariant } from '@/app/shared/types/props/size.props';
import type { PropsDisabled, PropsSelectionFeedback } from '@/app/shared/types/props/interaction.props';
import type { PropsInput } from '@/app/shared/types/props/input.props';
import { computed, ref } from 'vue';
import AppMarqueeText from '@/app/shared/components/ui/text/AppMarqueeText.vue';
import { useSelectionFeedback } from '@/app/shared/composables/interaction/useSelectionFeedback';
import { useControlSize } from '@/app/shared/composables/style/useControlSize';
import { useInputOptions } from '@/app/shared/composables/input/useInputOptions';
import { useInputTargets } from '@/app/shared/composables/input/useInputTargets';
import { LibStyle } from '@/core/lib/style';
import { Input } from '@/core/input';

import { resolveRadiusValue } from '@/app/shared/styles/contracts/radius.contract';

export interface iAppSegmentedControlOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface PropsAppSegmentedControl
  extends PropsWidth, PropsPadding, PropsBorderRadius, PropsSizeVariant, PropsDisabled, PropsSelectionFeedback, PropsInput {
  modelValue: string;
  options: readonly iAppSegmentedControlOption[];
}

const props = withDefaults(defineProps<PropsAppSegmentedControl>(), {
  disabled: false,
  sound: 'sfx.selection.default',
  vibration: true,
  size: 'middle',
  width: 'auto',
  maxWidth: '100%',
  paddingX: undefined,
  paddingY: undefined,
  borderRadius: 'md',
  input: undefined,
});

const { triggerSelectionFeedback } = useSelectionFeedback(props);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const focusedOptionValue = ref<string | null>(null);

const controlWidth = computed(() => LibStyle.toSizeValue(props.width));
const controlMaxWidth = computed(() => LibStyle.toSizeValue(props.maxWidth));
const controlBorderRadius = computed(() => resolveRadiusValue(props.borderRadius));
const { paddingX: itemPaddingX, paddingY: itemPaddingY, fontSize: itemFontSize } = useControlSize(props);
const isContentWidth = computed(() => props.width === 'fit-content' || props.width === 'auto');

function isOptionMarqueePlaying(option: iAppSegmentedControlOption) {
  return option.value === props.modelValue || option.value === focusedOptionValue.value;
}

function handleFocus(option: iAppSegmentedControlOption) {
  focusedOptionValue.value = option.value;
}

function handleBlur(option: iAppSegmentedControlOption) {
  if (focusedOptionValue.value === option.value) {
    focusedOptionValue.value = null;
  }
}

function handleSelect(option: iAppSegmentedControlOption) {
  if (props.disabled || option.disabled || option.value === props.modelValue) {
    return;
  }

  emit('update:modelValue', option.value);

  triggerSelectionFeedback();
}

const { inputFocus, inputAction } = useInputOptions(props);
const { setTarget } = useInputTargets<string>(inputAction, (value, event) => {
  if (event.phase !== 'release') return;

  const option = props.options.find((item) => item.value === value);
  if (option) handleSelect(option);
});
</script>

<template>
  <div
    class="app-segmented-control"
    :class="{
      'app-segmented-control--disabled': disabled,
      'app-segmented-control--content-width': isContentWidth,
    }"
    role="radiogroup"
  >
    <button
      v-for="option in options"
      :key="option.value"
      :ref="(element) => setTarget(option.value, element)"
      v-bind="{
        [Input.Attributes.Focus]: inputFocus ? '' : null,
        [Input.Attributes.FocusDisabled]: inputFocus && (disabled || option.disabled || option.value === modelValue) ? '' : null,
      }"
      class="app-segmented-control__item app-interactive"
      :class="{
        'app-interactive--selected': option.value === modelValue,
      }"
      type="button"
      role="radio"
      :aria-checked="option.value === modelValue"
      :data-cursor="option.value === modelValue ? 'default' : undefined"
      :disabled="disabled || option.disabled"
      @focus="handleFocus(option)"
      @blur="handleBlur(option)"
      @keydown.space.prevent
    >
      <AppMarqueeText
        class="app-segmented-control__text"
        :text="option.label"
        color="inherit"
        :font-size="itemFontSize"
        font-weight="bold"
        :uppercase="true"
        :play="isOptionMarqueePlaying(option)"
        :speed="option.value === modelValue ? 40 : undefined"
        :padding-x="itemPaddingX"
      />
    </button>
  </div>
</template>

<style scoped>
.app-segmented-control {
  display: inline-flex;
  width: v-bind(controlWidth);
  max-width: v-bind(controlMaxWidth);
  min-width: 0;
  border: var(--app-border-width-thick) var(--app-border-style-solid) var(--app-color-border-contrast);
  border-radius: v-bind(controlBorderRadius);
  overflow: hidden;
}

.app-segmented-control--content-width {
  display: inline-grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
}

.app-segmented-control__item {
  display: flex;
  flex: 1 1 0;
  align-items: center;
  justify-content: center;
  min-width: 0;
  box-sizing: border-box;
  padding: v-bind(itemPaddingY) 0;
  border: 0;
  border-right: var(--app-border-width-medium) var(--app-border-style-solid) var(--app-color-border-contrast);
  background: var(--app-color-surface-primary);
  color: var(--app-color-text-primary);
  appearance: none;

  &:last-child {
    border-right: 0;
  }
}

.app-segmented-control--content-width .app-segmented-control__item {
  width: 100%;
}

.app-segmented-control__text {
  display: block;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
</style>
