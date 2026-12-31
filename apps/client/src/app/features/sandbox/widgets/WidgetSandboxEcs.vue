<script setup lang="ts">
import { computed, ref } from 'vue';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppButton from '@/app/shared/components/ui/button/AppButton.vue';
import AppSegmentedControl from '@/app/shared/components/ui/control/AppSegmentedControl.vue';
import { createEntityCamera, createEntityExample, ENTITY_LIMIT, SHAPES } from '../examples/ecs/entities';
import type { tShape } from '../examples/ecs/entities';
import { getSandboxPalette } from '../stage/palette';
import type { PropsSandboxExample } from '../stage/stage.types';

const props = defineProps<PropsSandboxExample>();
const example = createEntityExample(getSandboxPalette());
const shape = ref<tShape>('box');
const ids = ref<number[]>([]);
const options = computed(() => SHAPES.map((value) => ({ value, label: props.ui[value] })));

function draw() {
  const objects = example.getObjects();
  ids.value = objects.map(({ id }) => id);
  props.present(objects, createEntityCamera);
}

function handleCreate() {
  example.add(shape.value);
  draw();
}

function handleRemove() {
  example.removeLast();
  draw();
}

function handleClear() {
  example.clear();
  draw();
}

draw();
</script>

<template>
  <AppFlex align="center" justify="between" aria-live="polite">
    <AppText :text="ui.entities" font-size="lg" />
    <AppText :text="`${ids.length} / ${ENTITY_LIMIT}`" font-size="lg" font-weight="bold" />
  </AppFlex>
  <AppText :text="ui.ecsHint" color="text-secondary" />
  <AppSegmentedControl v-model="shape" :options="options" :aria-label="ui.primitives" size="big" width="100%" />
  <AppButton size="small" :options-text="{ text: ui.create }" :disabled="ids.length >= ENTITY_LIMIT" @click="handleCreate" />
  <AppButton size="small" variant="secondary" :options-text="{ text: ui.remove }" :disabled="!ids.length" @click="handleRemove" />
  <AppButton size="small" variant="secondary" :options-text="{ text: ui.clear }" :disabled="!ids.length" @click="handleClear" />
  <AppText :text="ui.ids" color="text-secondary" />
  <AppText :text="ids.join(' · ') || ui.empty" />
</template>
