<script setup lang="ts">
import { computed, ref } from 'vue';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppButton from '@/app/shared/components/ui/button/AppButton.vue';
import AppSegmentedControl from '@/app/shared/components/ui/control/AppSegmentedControl.vue';
import type { LocaleSandboxUi } from '@/app/shared/types/locale/views/sandbox';
import UiArenaControls from '../controls/UiArenaControls.vue';
import { useSandboxLoop } from '../composables/useSandboxLoop';
import { createDial, createDialCamera } from '../examples/loop/dial';
import { createBoard, createBoardCamera } from '../examples/physics/board';
import { createPhysicsExample } from '../examples/physics/physics';
import { getSandboxPalette } from '../stage/palette';
import type { PropsSandboxExample } from '../stage/stage.types';

interface PropsWidgetSandboxSimulation extends PropsSandboxExample {
  ui: LocaleSandboxUi['simulation'];
  mode: 'physics' | 'arena' | 'loop';
}

const props = defineProps<PropsWidgetSandboxSimulation>();
const SPEEDS = ['0.25', '0.5', '1', '2'].map((value) => ({ value, label: value + '×' }));
const palette = getSandboxPalette();
const contacts = ref(0);
const finished = computed(() => props.mode === 'physics' && contacts.value === 2);
const tickRate = props.mode === 'loop' ? 10 : 60;
const dial = props.mode === 'loop' ? createDial(palette) : undefined;
const board = props.mode !== 'loop' ? createBoard(palette) : undefined;
let world = props.mode !== 'loop' ? createPhysicsExample(props.mode) : undefined;
let direction = { x: 0, z: 0 };

function handleMove(value: typeof direction) {
  direction = value;
}

function advance(deltaTime: number) {
  world?.tick(deltaTime, direction);
}

function draw(tick: number) {
  if (dial) {
    props.present(dial(tick), createDialCamera);
    return;
  }

  if (!world || !board) return;

  contacts.value = world.getContactCount();
  props.present(board(world.getBodies()), createBoardCamera);

  if (finished.value) setPaused(true);
}

const { tick, paused, speed, step, setPaused, restart } = useSandboxLoop(tickRate, advance, draw);

function handleReset() {
  if (props.mode !== 'loop') world = createPhysicsExample(props.mode);

  restart();
}
</script>

<template>
  <AppText :text="ui[mode].hint" />
  <AppFlex v-if="mode === 'arena'" justify="center">
    <UiArenaControls :labels="ui.arena.directions" @move="handleMove" />
  </AppFlex>
  <AppFlex v-if="mode !== 'loop'" align="center" justify="between" aria-live="polite">
    <AppText :text="ui.contacts" color="text-secondary" />
    <AppText :text="String(contacts)" font-size="lg" font-weight="bold" />
  </AppFlex>
  <AppFlex v-if="mode !== 'arena'" align="center" justify="between">
    <AppText :text="ui.tick" color="text-secondary" />
    <AppText :text="String(tick)" font-size="xl" line-height="tight" font-weight="bold" />
  </AppFlex>
  <AppText v-if="finished" :text="ui.physics.blocked" color="text-secondary" role="status" />
  <template v-else>
    <AppText :text="ui.speed" color="text-secondary" />
    <AppSegmentedControl v-model="speed" :options="SPEEDS" :aria-label="ui.speed" width="100%" />
    <AppFlex :gap="3">
      <AppButton
        size="small"
        width="100%"
        :padding-x="3"
        :options-text="{ text: paused ? ui.resume : ui.pause }"
        @click="setPaused(!paused)"
      />
      <AppButton size="small" width="100%" variant="secondary" :options-text="{ text: ui.step }" @click="step" />
    </AppFlex>
  </template>
  <AppButton size="small" variant="secondary" :options-text="{ text: ui.restart }" @click="handleReset" />
</template>
