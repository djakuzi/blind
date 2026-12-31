<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import AppIcon from '@/app/shared/components/elements/media/AppIcon.vue';
import { useInputTarget } from '@/app/shared/composables/input/useInputTarget';
import { UI_INPUT_ACTION, UI_INPUT_CONTEXT } from '@/app/shared/constants/input/uiInput.const';
import { Input } from '@/core/input';
import type { iInputSubscription, tInputEvent, tInputNavigationDirection } from '@/core/input';

type tDirection = tInputNavigationDirection;

export interface PropsUiArenaControls {
  labels: Record<tDirection, string>;
}

defineProps<PropsUiArenaControls>();
const emit = defineEmits<{ move: [direction: { x: number; z: number }] }>();

const DIRECTIONS = ['up', 'left', 'right', 'down'] as const;
const KEYS: Record<string, tDirection> = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

const pad = ref<HTMLElement | null>(null);
const isControlling = ref(true);
const held = ref(new Map<string | number, tDirection>());
const pressed = computed(() => new Set(held.value.values()));
const subscriptions: iInputSubscription[] = [];

function updateMovement() {
  const active = pressed.value;
  emit('move', {
    x: Number(active.has('right')) - Number(active.has('left')),
    z: Number(active.has('down')) - Number(active.has('up')),
  });
}

function stopMovement() {
  held.value.clear();
  updateMovement();
}

function focusPad() {
  if (!pad.value || Input.getActiveContext() !== UI_INPUT_CONTEXT) return false;

  const button = Input.getFocusableElements().find((element) => pad.value?.contains(element));
  if (!button) return false;

  if (!pad.value.contains(document.activeElement)) button.focus({ preventScroll: true });

  return true;
}

function handleKeyboard(event: tInputEvent) {
  if (event.source !== 'keyboard') return;

  if (event.name !== 'press') {
    if (held.value.delete(event.control)) updateMovement();
    return;
  }

  if (event.control === 'Escape' && isControlling.value && pad.value?.contains(document.activeElement)) {
    stopMovement();
    isControlling.value = false;
    Input.getFocusableElements()
      .find((element) => !pad.value?.contains(element))
      ?.focus({ preventScroll: true });
    return;
  }

  const direction = KEYS[event.control];
  if (!direction || (!isControlling.value && event.control.startsWith('Arrow')) || !focusPad()) return;

  isControlling.value = true;
  held.value.set(event.control, direction);
  updateMovement();
}

useInputTarget(
  pad,
  UI_INPUT_ACTION.activate,
  ({ input, phase }) => {
    if (input.source === 'wheel' || phase === 'move') return;

    const id = input.source === 'keyboard' ? input.control : input.pointerId;
    if (phase === 'press') {
      const button = input.target instanceof Element ? input.target.closest('button') : null;
      const direction = DIRECTIONS.find((value) => value === button?.dataset.direction);
      if (!direction) return;

      isControlling.value = true;
      held.value.set(id, direction);
    } else {
      held.value.delete(id);
    }

    updateMovement();
  },
  { requireFocus: false },
);

function handleFocusOut(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && pad.value?.contains(event.relatedTarget)) return;

  stopMovement();
}

onMounted(() => {
  subscriptions.push(
    Input.subscribe('press', handleKeyboard),
    Input.subscribe('release', handleKeyboard),
    Input.subscribe('cancel', handleKeyboard),
  );
  nextTick(focusPad);
});

onBeforeUnmount(() => {
  subscriptions.forEach((subscription) => subscription.unsubscribe());
  stopMovement();
});
</script>

<template>
  <div
    ref="pad"
    class="ui-arena-controls"
    v-bind="{ [Input.Attributes.NavigationOwn]: isControlling ? Input.Navigation.All : null }"
    @focusout="handleFocusOut"
  >
    <button
      v-for="direction in DIRECTIONS"
      :key="direction"
      v-bind="{ [Input.Attributes.Focus]: '' }"
      type="button"
      class="ui-arena-controls__button"
      :data-direction="direction"
      :data-active="pressed.has(direction)"
      :aria-label="labels[direction]"
      @keydown.space.prevent
    >
      <AppIcon class="ui-arena-controls__arrow" group="back" icon="backArrow" width="55%" />
    </button>
  </div>
</template>

<style scoped>
.ui-arena-controls {
  display: grid;
  grid-template:
    '. up .' 1fr
    'left . right' 1fr
    '. down .' 1fr / 1fr 1fr 1fr;
  gap: var(--app-space-2);
  width: 22rem;
  aspect-ratio: 1;
  touch-action: none;
}

.ui-arena-controls__button {
  display: grid;
  place-items: center;
  border: var(--app-border-width-medium) solid var(--app-color-border-strong);
  border-radius: var(--app-radius-md);
  background: var(--app-color-surface-elevated);
  touch-action: none;

  &:focus {
    border-color: var(--app-color-primary);
  }

  &[data-active='true'] {
    background: var(--app-color-primary);
    border-color: var(--app-color-on-primary);
  }

  &[data-direction='up'] {
    grid-area: up;
    rotate: -90deg;
  }

  &[data-direction='left'] {
    grid-area: left;
    rotate: 180deg;
  }

  &[data-direction='right'] {
    grid-area: right;
  }

  &[data-direction='down'] {
    grid-area: down;
    rotate: 90deg;
  }
}

.ui-arena-controls__arrow {
  pointer-events: none;
}
</style>
