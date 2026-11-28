<script setup lang="ts">
import type { PropsWidth } from '@/app/shared/types/props/dimensions.props';
import type { PropsPadding } from '@/app/shared/types/props/spacing.props';
import type { PropsSurface } from '@/app/shared/types/props/surface.props';
import type { PropsSizeVariant } from '@/app/shared/types/props/size.props';
import type { PropsFont } from '@/app/shared/types/props/typography.props';
import type { PropsDisabled } from '@/app/shared/types/props/interaction.props';
import type { PropsAccessibility } from '@/app/shared/types/props/accessibility.props';
import type { PropsInput } from '@/app/shared/types/props/input.props';
import { computed, ref } from 'vue';
import { LibStyle } from '@/core/lib/style';
import { useControlSize } from '@/app/shared/composables/style/useControlSize';
import { useInputOptions } from '@/app/shared/composables/input/useInputOptions';
import { Input } from '@/core/input';

import { resolveColorValue, type tColorValue } from '@/app/shared/styles/contracts/color.contract';
import { resolveFontSizeValue } from '@/app/shared/styles/contracts/fontSize.contract';
import { resolveFontWeightValue } from '@/app/shared/styles/contracts/fontWeight.contract';
import { resolveSurface } from '@/app/shared/styles/helpers/resolveSurface.helper';

export interface PropsAppInputSearch
  extends PropsWidth, PropsPadding, PropsSurface, PropsSizeVariant, PropsFont, PropsDisabled, PropsAccessibility, PropsInput {
  modelValue: string;
  placeholder?: string;
  readonly?: boolean;
  textColor?: tColorValue;
  placeholderColor?: tColorValue;
  name?: string;
  autocomplete?: string;
}

const props = withDefaults(defineProps<PropsAppInputSearch>(), {
  placeholder: undefined,
  disabled: false,
  readonly: false,
  size: 'middle',
  width: '100%',
  maxWidth: '100%',
  paddingX: undefined,
  paddingY: undefined,
  backgroundColor: 'surface-primary',
  textColor: 'text-primary',
  placeholderColor: 'text-tertiary',
  borderColor: 'border-contrast',
  borderWidth: 'thick',
  borderStyle: 'solid',
  borderRadius: 'md',
  fontSize: undefined,
  fontWeight: 'medium',
  name: undefined,
  autocomplete: 'off',
  ariaLabel: undefined,
  ariaLabelledby: undefined,
  ariaDescribedby: undefined,
  input: undefined,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
}>();

const inputRef = ref<HTMLInputElement | null>(null);
const { inputFocus } = useInputOptions(props);

const { paddingX, paddingY, fontSize } = useControlSize(props);
const inputSurface = computed(() => resolveSurface(props));

const inputStyle = computed(() => ({
  '--cp-input-search-width': LibStyle.toSizeValue(props.width),
  '--cp-input-search-max-width': LibStyle.toSizeValue(props.maxWidth),
  '--cp-input-search-padding-x': paddingX.value,
  '--cp-input-search-padding-y': paddingY.value,
  '--cp-input-search-background-color': inputSurface.value.backgroundColor,
  '--cp-input-search-text-color': resolveColorValue(props.disabled ? 'text-disabled' : props.textColor),
  '--cp-input-search-placeholder-color': resolveColorValue(props.disabled ? 'text-disabled' : props.placeholderColor),
  '--cp-input-search-border-color': inputSurface.value.borderColor,
  '--cp-input-search-border-width': inputSurface.value.borderWidth,
  '--cp-input-search-border-style': inputSurface.value.borderStyle,
  '--cp-input-search-border-radius': inputSurface.value.borderRadius,
  '--cp-input-search-font-size': resolveFontSizeValue(fontSize.value),
  '--cp-input-search-font-weight': resolveFontWeightValue(props.fontWeight),
}));

function handleInput(event: Event) {
  const target = event.target;

  if (!(target instanceof HTMLInputElement)) {
    return;
  }

  emit('update:modelValue', target.value);
}

function handleFocus(event: FocusEvent) {
  emit('focus', event);
}

function handleBlur(event: FocusEvent) {
  emit('blur', event);
}

function focus(options?: FocusOptions) {
  inputRef.value?.focus(options);
}

function blur() {
  inputRef.value?.blur();
}

function select() {
  inputRef.value?.select();
}

defineExpose({
  focus,
  blur,
  select,
});
</script>

<template>
  <input
    ref="inputRef"
    v-bind="inputFocus ? { [Input.Attributes.Focus]: '' } : {}"
    class="app-input-search"
    :style="inputStyle"
    type="search"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :name="name"
    :autocomplete="autocomplete"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    :aria-describedby="ariaDescribedby"
    autocapitalize="none"
    spellcheck="false"
    enterkeyhint="search"
    @input="handleInput"
    @focus="handleFocus"
    @blur="handleBlur"
  />
</template>

<style scoped>
.app-input-search {
  display: block;
  width: var(--cp-input-search-width);
  max-width: var(--cp-input-search-max-width);
  min-width: 0;
  box-sizing: border-box;
  padding: var(--cp-input-search-padding-y) var(--cp-input-search-padding-x);
  border: var(--cp-input-search-border-width) var(--cp-input-search-border-style) var(--cp-input-search-border-color);
  border-radius: var(--cp-input-search-border-radius);
  background: var(--cp-input-search-background-color);
  color: var(--cp-input-search-text-color);
  font-family: inherit;
  font-size: var(--cp-input-search-font-size);
  font-weight: var(--cp-input-search-font-weight);
  line-height: var(--app-line-height-control);
  letter-spacing: var(--app-letter-spacing-normal);
  appearance: none;
  -webkit-appearance: none;
  outline: none;
  transition:
    border-color var(--app-motion-duration-base) var(--app-motion-ease-default),
    background-color var(--app-motion-duration-base) var(--app-motion-ease-default),
    color var(--app-motion-duration-base) var(--app-motion-ease-default);

  &::placeholder {
    color: var(--cp-input-search-placeholder-color);
    opacity: 1;
  }

  &::-webkit-search-decoration,
  &::-webkit-search-cancel-button {
    display: none;
    -webkit-appearance: none;
  }

  &:not(:disabled):focus {
    border-color: var(--app-color-primary);
  }

  &:disabled {
    background: var(--app-color-surface-secondary);
    color: var(--app-color-text-disabled);
    cursor: var(--app-cursor-disabled);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-input-search {
    transition: none;
  }
}
</style>
