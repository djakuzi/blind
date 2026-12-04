<script setup lang="ts">
import type { PropsWidth } from '@/app/shared/types/props/dimensions.props';
import type { PropsSelectionFeedback } from '@/app/shared/types/props/interaction.props';
import type { PropsInput } from '@/app/shared/types/props/input.props';
import { computed, ref, watch } from 'vue';
import { useSelectionFeedback } from '@/app/shared/composables/interaction/useSelectionFeedback';
import { useInputOptions } from '@/app/shared/composables/input/useInputOptions';
import { useInputTarget } from '@/app/shared/composables/input/useInputTarget';
import { useInputTargets } from '@/app/shared/composables/input/useInputTargets';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppModal from '@/app/shared/components/interaction/overlay/AppModal.vue';
import type { PropsAppModal } from '@/app/shared/components/interaction/overlay/AppModal.vue';
import AppInfoRow from '@/app/shared/components/ui/info/AppInfoRow.vue';
import type { iAppInfoRowImage, PropsAppInfoRow } from '@/app/shared/components/ui/info/AppInfoRow.vue';
import AppInputSearch from '@/app/shared/components/ui/input/AppInputSearch.vue';
import type { PropsAppInputSearch } from '@/app/shared/components/ui/input/AppInputSearch.vue';
import { LibStyle } from '@/core/lib/style';
import { Input } from '@/core/input';

export interface iWidgetSearchPickerItem {
  value: string;
  label: string;
  image?: iAppInfoRowImage;
  searchText?: string;
  disabled?: boolean;
}

export interface PropsWidgetSearchPicker extends PropsWidth, PropsSelectionFeedback, PropsInput {
  modelValue: boolean;
  items: readonly iWidgetSearchPickerItem[];
  selectedValue?: string;
  title?: string;
  emptyText?: string;
  triggerAriaLabel?: string;
  optionsModal?: Omit<PropsAppModal, 'modelValue'>;
  optionsSearch?: Omit<PropsAppInputSearch, 'modelValue'>;
  optionsRow?: Omit<PropsAppInfoRow, 'text' | 'image'>;
}

const props = withDefaults(defineProps<PropsWidgetSearchPicker>(), {
  selectedValue: undefined,
  title: undefined,
  emptyText: undefined,
  triggerAriaLabel: undefined,
  width: '100%',
  maxWidth: '100%',
  sound: 'sfx.selection.default',
  vibration: true,
  optionsModal: undefined,
  optionsSearch: undefined,
  optionsRow: undefined,
  input: undefined,
});

const { triggerSelectionFeedback } = useSelectionFeedback(props);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  select: [value: string, item: iWidgetSearchPickerItem];
}>();

defineSlots<{
  empty?(): unknown;
}>();

const searchQuery = ref('');
const triggerElement = ref<HTMLButtonElement | null>(null);
const { inputFocus, inputAction } = useInputOptions(props);

const selectedItem = computed(() => props.items.find((item) => item.value === props.selectedValue));

const triggerText = computed(() => selectedItem.value?.label ?? props.selectedValue ?? '');

const triggerStyle = computed(() => ({
  '--cp-widget-search-picker-width': LibStyle.toSizeValue(props.width),
  '--cp-widget-search-picker-max-width': LibStyle.toSizeValue(props.maxWidth),
}));

const modalProps = computed<Omit<PropsAppModal, 'modelValue'>>(() => ({
  ...props.optionsModal,
  optionsBody: props.optionsModal?.optionsBody ?? { paddingX: 0, paddingY: 0 },
  ariaLabel: props.optionsModal?.ariaLabel ?? props.title,
}));

const searchProps = computed<Omit<PropsAppInputSearch, 'modelValue'>>(() => ({
  ...props.optionsSearch,
  input: props.optionsSearch?.input ?? props.input,
  width: props.optionsSearch?.width ?? '100%',
}));

const rowProps = computed<Omit<PropsAppInfoRow, 'text' | 'image'>>(() => ({
  ...props.optionsRow,
  paddingX: props.optionsRow?.paddingX ?? 6,
  paddingY: props.optionsRow?.paddingY ?? 4,
}));

const normalizedSearchQuery = computed(() => searchQuery.value.trim().toLocaleLowerCase());

const filteredItems = computed(() => {
  const query = normalizedSearchQuery.value;

  if (!query) {
    return props.items;
  }

  return props.items.filter((item) => {
    const searchValue = `${item.label} ${item.searchText ?? ''}`.trim().toLocaleLowerCase();

    return searchValue.includes(query);
  });
});

function handleModelValueUpdate(value: boolean) {
  emit('update:modelValue', value);
}

function handleTriggerClick() {
  emit('update:modelValue', true);
}

function handleSelect(item: iWidgetSearchPickerItem) {
  if (item.disabled || item.value === props.selectedValue) {
    return;
  }

  emit('select', item.value, item);

  triggerSelectionFeedback();
}

useInputTarget(triggerElement, inputAction, (event) => {
  if (event.phase === 'release') handleTriggerClick();
});

const { setTarget } = useInputTargets<string>(inputAction, (value, event) => {
  if (event.phase !== 'release') return;

  const item = filteredItems.value.find((entry) => entry.value === value);
  if (item) handleSelect(item);
});

function resolveItemImage(item: iWidgetSearchPickerItem) {
  if (!item.image) {
    return undefined;
  }

  return {
    loading: 'lazy',
    ...item.image,
  } satisfies iAppInfoRowImage;
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (!isOpen) {
      searchQuery.value = '';
    }
  },
);
</script>

<template>
  <button
    ref="triggerElement"
    v-bind="inputFocus ? { [Input.Attributes.Focus]: '' } : {}"
    class="widget-search-picker__trigger app-interactive"
    type="button"
    :style="triggerStyle"
    :aria-label="triggerAriaLabel"
    @keydown.space.prevent
  >
    <AppInfoRow
      :text="triggerText"
      :image="selectedItem?.image"
      size="big"
      width="fit-content"
      max-width="100%"
      :padding-x="5"
      :padding-y="3"
    />
  </button>

  <AppModal v-bind="modalProps" :model-value="modelValue" @update:model-value="handleModelValueUpdate">
    <template #header>
      <AppFlex direction="column" :gap="4" width="100%">
        <AppText
          v-if="title"
          :text="title"
          tag="span"
          font-size="lg"
          font-weight="bold"
          :uppercase="false"
          :ellipsis="true"
          :max-lines="1"
        />

        <AppInputSearch v-bind="searchProps" v-model="searchQuery" />
      </AppFlex>
    </template>

    <div class="widget-search-picker">
      <template v-if="filteredItems.length">
        <button
          v-for="item in filteredItems"
          :key="item.value"
          :ref="(element) => setTarget(item.value, element)"
          v-bind="{
            [Input.Attributes.Focus]: inputFocus ? '' : null,
            [Input.Attributes.FocusDisabled]: inputFocus && (item.disabled || item.value === selectedValue) ? '' : null,
          }"
          class="widget-search-picker__item app-interactive"
          :class="{
            'app-interactive--selected': item.value === selectedValue,
          }"
          type="button"
          :disabled="item.disabled"
          :aria-pressed="item.value === selectedValue"
          :data-cursor="item.value === selectedValue ? 'default' : undefined"
          @keydown.space.prevent
        >
          <AppInfoRow v-bind="rowProps" :text="item.label" :image="resolveItemImage(item)" />
        </button>
      </template>

      <slot v-else name="empty">
        <AppText
          v-if="emptyText"
          class="widget-search-picker__empty"
          :text="emptyText"
          tag="span"
          color="text-tertiary"
          font-size="md"
          font-weight="medium"
          :uppercase="false"
          :ellipsis="true"
          :max-lines="2"
        />
      </slot>
    </div>
  </AppModal>
</template>

<style scoped>
.widget-search-picker__trigger {
  display: block;
  width: var(--cp-widget-search-picker-width);
  max-width: var(--cp-widget-search-picker-max-width);
  min-width: 0;
  box-sizing: border-box;
  padding: 0;
  border: var(--app-border-width-thick) var(--app-border-style-solid) var(--app-color-border-contrast);
  border-radius: var(--app-radius-md);
  background: var(--app-color-surface-primary);
  color: var(--app-color-text-primary);
  text-align: left;
  appearance: none;
}

.widget-search-picker {
  width: 100%;
  min-width: 0;
}

.widget-search-picker__item {
  display: block;
  width: 100%;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--app-color-text-primary);
  text-align: left;
  appearance: none;
}

.widget-search-picker__trigger :deep(.app-info-row__media),
.widget-search-picker__item :deep(.app-info-row__media) {
  /* border-radius: var(--app-radius-xs); */
  box-shadow: 0 0 0 var(--app-border-width-medium) var(--app-color-blind-black);
  overflow: hidden;
}

.widget-search-picker__empty {
  display: block;
  padding: var(--app-padding-6);
  text-align: center;
}
</style>
