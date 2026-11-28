<script setup lang="ts">
import type { PropsWidth } from '@/app/shared/types/props/dimensions.props';
import type { PropsSizeVariant } from '@/app/shared/types/props/size.props';
import type { PropsDisabled } from '@/app/shared/types/props/interaction.props';
import type { PropsAccessibility } from '@/app/shared/types/props/accessibility.props';
import type { PropsInput } from '@/app/shared/types/props/input.props';
import { computed, ref } from 'vue';
import { LibStyle } from '@/core/lib/style';
import { useControlSize } from '@/app/shared/composables/style/useControlSize';
import { useInputOptions } from '@/app/shared/composables/input/useInputOptions';
import { Input } from '@/core/input';

import { resolveFontSizeValue } from '@/app/shared/styles/contracts/fontSize.contract';

export interface PropsAppInputSearch extends PropsWidth, PropsSizeVariant, PropsDisabled, PropsAccessibility, PropsInput {
  modelValue: string;
  placeholder?: string;
  readonly?: boolean;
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

const inputStyle = computed(() => ({
  '--cp-input-search-width': LibStyle.toSizeValue(props.width),
  '--cp-input-search-max-width': LibStyle.toSizeValue(props.maxWidth),
  '--cp-input-search-padding-x': paddingX.value,
  '--cp-input-search-padding-y': paddingY.value,
  '--cp-input-search-font-size': resolveFontSizeValue(fontSize.value),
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
  border: var(--app-border-width-thick) var(--app-border-style-solid) var(--app-color-border-contrast);
  border-radius: var(--app-radius-md);
  background: var(--app-color-surface-primary);
  color: var(--app-color-text-primary);
  font-family: inherit;
  font-size: var(--cp-input-search-font-size);
  font-weight: var(--app-font-weight-medium);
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
    color: var(--app-color-text-tertiary);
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

  &:disabled::placeholder {
    color: var(--app-color-text-disabled);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-input-search {
    transition: none;
  }
}
</style>
