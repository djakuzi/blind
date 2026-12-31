<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import { render } from '@blind/engine/render';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppButton from '@/app/shared/components/ui/button/AppButton.vue';
import AppSegmentedControl from '@/app/shared/components/ui/control/AppSegmentedControl.vue';
import AppSwitch from '@/app/shared/components/ui/control/AppSwitch.vue';
import type { LocaleSandboxUi } from '@/app/shared/types/locale/views/sandbox';
import { addModel, createModelCamera } from '../examples/render/model/model';
import { addPrimitives, CAMERAS, createExampleCamera, EXAMPLES } from '../examples/render/primitives';
import type { tCamera, tExample } from '../examples/render/primitives';
import { getSandboxPalette } from '../stage/palette';
import type { PropsSandboxExample } from '../stage/stage.types';

interface PropsWidgetSandboxRender extends PropsSandboxExample {
  ui: LocaleSandboxUi['render'];
  shared: LocaleSandboxUi['shared'];
  exampleLabel: string;
  offLabel: string;
}

const props = defineProps<PropsWidgetSandboxRender>();
const MODES = ['model', 'primitives'] as const;
const LIGHTS = ['left', 'right', 'off'] as const;
const palette = getSandboxPalette();
const mode = ref<(typeof MODES)[number]>('model');
const light = ref<(typeof LIGHTS)[number]>('left');
const texture = ref(true);
const example = ref<tExample>('scene');
const camera = ref<tCamera>('perspective');
const isEmpty = ref(false);
const modes = computed(() => MODES.map((value) => ({ value, label: value === 'model' ? props.ui.model : props.shared.primitives })));
const lights = computed(() => LIGHTS.map((value) => ({ value, label: value === 'off' ? props.offLabel : props.ui.light[value] })));
const examples = computed(() =>
  EXAMPLES.map((value) => ({ value, label: value === 'scene' ? props.ui.scene : props.shared.shapes[value] })),
);
const cameras = computed(() => CAMERAS.map((value) => ({ value, label: props.ui.camera[value] })));

const objects = computed(() => {
  const scene = render.scene.create();

  if (mode.value === 'model') {
    addModel(scene, { light: light.value, texture: texture.value });
  } else {
    addPrimitives(scene, example.value, { box: palette.red, sphere: palette.white, plane: palette.blue });
  }

  return scene.getObjects();
});

watchEffect(() => {
  const view = camera.value;
  const shape = example.value;
  const isModel = mode.value === 'model';

  props.present(isEmpty.value ? [] : objects.value, (aspect) =>
    isModel ? createModelCamera(view === 'top', aspect) : createExampleCamera(view, shape, aspect),
  );
});
</script>

<template>
  <AppSegmentedControl v-model="mode" :options="modes" :aria-label="exampleLabel" size="big" width="100%" :disabled="isEmpty" />
  <template v-if="mode === 'model'">
    <AppText :text="ui.light.title" font-size="lg" />
    <AppSegmentedControl v-model="light" :options="lights" :aria-label="ui.light.title" width="100%" :disabled="isEmpty" />
    <AppFlex align="center" justify="between">
      <AppText :text="ui.texture" font-size="lg" />
      <AppSwitch v-model="texture" :accessibility-label="ui.texture" :disabled="isEmpty" />
    </AppFlex>
  </template>
  <AppSegmentedControl
    v-else
    v-model="example"
    :options="examples"
    :aria-label="shared.primitives"
    width="100%"
    :padding-x="2"
    :disabled="isEmpty"
  />
  <AppText :text="ui.camera.title" font-size="lg" />
  <AppSegmentedControl v-model="camera" :options="cameras" :aria-label="ui.camera.title" width="100%" :disabled="isEmpty" />
  <AppText :text="ui.hints[mode]" color="text-secondary" />
  <AppButton size="small" :options-text="{ text: isEmpty ? ui.restore : shared.clear }" @click="isEmpty = !isEmpty" />
</template>
