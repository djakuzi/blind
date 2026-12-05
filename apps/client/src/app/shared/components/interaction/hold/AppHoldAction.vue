<script setup lang="ts">
import type { PropsWidth } from '@/app/shared/types/props/dimensions.props';
import type { PropsDisabled } from '@/app/shared/types/props/interaction.props';
import type { PropsInput } from '@/app/shared/types/props/input.props';
import { computed, onBeforeUnmount, provide, ref, watch } from 'vue';
import { FILL_CONTEXT } from '@/app/shared/context/fill/fill.context';
import { LibStyle } from '@/core/lib/style';
import { Input } from '@/core/input';
import { useInputOptions } from '@/app/shared/composables/input/useInputOptions';
import { useInputTarget } from '@/app/shared/composables/input/useInputTarget';
import { useAppCursor } from '@/app/shared/composables/interaction/useAppCursor';
import type { iInputTargetEvent } from '@/core/input';

import { useAudio } from '@/app/shared/composables/audio/useAudio';
import { LibNumber } from '@/core/lib/number';
import { LibScheduler } from '@/core/lib/scheduler';
import type { tAudioId } from '@/core/media/audio';
import { ToolVibration } from '@/core/platform';

interface iAppHoldActionActions {
  complete?: () => void;
}

export interface PropsAppHoldAction extends PropsWidth, PropsDisabled, PropsInput {
  actions?: iAppHoldActionActions;
  duration?: number;
  fillDuration?: number;
  holdStartDelay?: number;
  initialProgress?: number;
  moveCancelThreshold?: number;
  releaseDuration?: number;
  resetOnComplete?: boolean;
  progressSound?: tAudioId | null;
  sound?: tAudioId | null;
  startSound?: tAudioId | null;
  vibrationDuration?: number;
}

const props = withDefaults(defineProps<PropsAppHoldAction>(), {
  actions: undefined,
  disabled: false,
  duration: 650,
  fillDuration: undefined,
  holdStartDelay: 0,
  initialProgress: 15,
  maxWidth: '100%',
  moveCancelThreshold: 6,
  releaseDuration: 140,
  resetOnComplete: false,
  progressSound: 'sfx.interaction.hold-progress',
  sound: 'sfx.interaction.hold-complete',
  startSound: 'sfx.interaction.hold-start',
  vibrationDuration: 45,
  width: '100%',
  input: undefined,
});

const emit = defineEmits<{
  complete: [];
}>();

const { play, loop, setLoopVolume, stop } = useAudio();
const cursor = useAppCursor();

const PROGRESS_SOUND_START_DELAY = 0;
const PROGRESS_SOUND_START_VOLUME = 0.1;
const PROGRESS_SOUND_END_VOLUME = 0.48;
const PROGRESS_SOUND_RELEASE_DURATION = 22;

const isHolding = ref(false);
const isProgressActive = ref(false);
const hasCompleted = ref(false);
const progress = ref(0);
const rootElement = ref<HTMLElement | null>(null);
const { inputFocus, inputAction } = useInputOptions(props);

let holdStartedAt = 0;
let holdDuration = 0;
let holdStartX = 0;
let holdStartY = 0;
const progressFrame = LibScheduler.createAnimationFrame();
const holdStartTimer = LibScheduler.createTimeout();
const holdCompleteTimer = LibScheduler.createTimeout();
const progressSoundStartTimer = LibScheduler.createTimeout();
const progressSoundFadeTimer = LibScheduler.createTimeout();
const progressSoundStopTimer = LibScheduler.createTimeout();

let progressSoundSession = 0;
let activeProgressSoundId: tAudioId | undefined;

let activePointerId: number | undefined;
let activePointerTarget: HTMLElement | undefined;
let activeInputKey: string | undefined;

function getCurrentTime(): number {
  return performance.now();
}

function setHoldStartPosition(x: number, y: number) {
  holdStartX = x;
  holdStartY = y;
}

function hasExceededMoveThreshold(x: number, y: number): boolean {
  const threshold = Math.max(0, props.moveCancelThreshold);

  return Math.hypot(x - holdStartX, y - holdStartY) >= threshold;
}

const normalizedInitialProgress = computed(() => LibNumber.clampFinite(props.initialProgress, 0, 100, 0));
const normalizedFillDuration = computed(() => Math.max(1, props.fillDuration ?? props.duration));
const normalizedHoldStartDelay = computed(() => Math.max(0, props.holdStartDelay));
const normalizedReleaseDuration = computed(() => Math.max(0, props.releaseDuration));
const normalizedProgress = computed(() => LibNumber.clampFinite(progress.value, 0, 100, 0));
const progressRatio = computed(() => normalizedProgress.value / 100);

provide(FILL_CONTEXT, {
  rootElement,
  progressRatio,
  isActive: isProgressActive,
  isHolding,
  sampleCoverage: ref(),
});

const holdActionStyle = computed(() => ({
  '--cp-hold-action-width': LibStyle.toSizeValue(props.width) ?? 'auto',
  '--cp-hold-action-max-width': LibStyle.toSizeValue(props.maxWidth) ?? 'none',
}));

function setProgress(value: number) {
  progress.value = LibNumber.clampFinite(value, 0, 100, 0);
}

setProgress(normalizedInitialProgress.value);

watch(normalizedInitialProgress, (initialProgress) => {
  if (isHolding.value) {
    return;
  }

  setProgress(initialProgress);
});

function runAudioRequest(request: Promise<void>, action: string) {
  request.catch((error) => {
    console.error(`Failed to ${action} hold progress audio:`, error);
  });
}

async function startProgressSound() {
  const soundId = props.progressSound;

  if (soundId === null || !isHolding.value) {
    return;
  }

  const session = ++progressSoundSession;

  await loop(soundId, {
    volume: PROGRESS_SOUND_START_VOLUME,
  });

  if (session !== progressSoundSession || !isHolding.value || props.progressSound !== soundId) {
    return;
  }

  activeProgressSoundId = soundId;

  const rampDuration = Math.max(0, holdDuration - PROGRESS_SOUND_START_DELAY - PROGRESS_SOUND_RELEASE_DURATION);

  await setLoopVolume(soundId, {
    volume: PROGRESS_SOUND_END_VOLUME,
    duration: rampDuration / 1000,
  });
}

function fadeProgressSoundForComplete() {
  const soundId = activeProgressSoundId;

  if (soundId === undefined) {
    return;
  }

  runAudioRequest(
    setLoopVolume(soundId, {
      volume: 0,
      duration: PROGRESS_SOUND_RELEASE_DURATION / 1000,
    }),
    'fade before complete',
  );
}

function scheduleProgressSound() {
  progressSoundStartTimer.cancel();
  progressSoundFadeTimer.cancel();
  progressSoundStopTimer.cancel();

  if (props.progressSound === null) {
    return;
  }

  const delay = Math.min(PROGRESS_SOUND_START_DELAY, holdDuration);

  if (delay === 0) {
    runAudioRequest(startProgressSound(), 'start');
  } else {
    progressSoundStartTimer.start(() => {
      runAudioRequest(startProgressSound(), 'start');
    }, delay);
  }

  const fadeDelay = Math.max(0, holdDuration - PROGRESS_SOUND_RELEASE_DURATION);

  progressSoundFadeTimer.start(fadeProgressSoundForComplete, fadeDelay);
}

function stopProgressSound(isImmediate = false) {
  progressSoundSession += 1;
  progressSoundStartTimer.cancel();
  progressSoundFadeTimer.cancel();
  progressSoundStopTimer.cancel();

  const soundId = activeProgressSoundId ?? props.progressSound;

  activeProgressSoundId = undefined;

  if (soundId === null) {
    return;
  }

  if (isImmediate || PROGRESS_SOUND_RELEASE_DURATION <= 0) {
    runAudioRequest(stop(soundId), 'stop');
    return;
  }

  runAudioRequest(
    setLoopVolume(soundId, {
      volume: 0,
      duration: PROGRESS_SOUND_RELEASE_DURATION / 1000,
    }),
    'fade',
  );

  progressSoundStopTimer.start(() => {
    runAudioRequest(stop(soundId), 'stop');
  }, PROGRESS_SOUND_RELEASE_DURATION);
}

function stopProgressSoundForComplete() {
  progressSoundSession += 1;
  progressSoundStartTimer.cancel();
  progressSoundFadeTimer.cancel();
  progressSoundStopTimer.cancel();

  const soundId = activeProgressSoundId ?? props.progressSound;

  activeProgressSoundId = undefined;

  if (soundId === null) {
    return;
  }

  runAudioRequest(stop(soundId), 'stop before complete');
}

function completeHold() {
  if (hasCompleted.value || !isHolding.value) {
    return;
  }

  holdCompleteTimer.cancel();
  progressFrame.cancel();
  stopProgressSoundForComplete();

  ToolVibration.vibrate({
    duration: props.vibrationDuration,
  });

  if (props.sound !== null) {
    play(props.sound);
  }

  hasCompleted.value = true;
  setProgress(100);

  props.actions?.complete?.();
  emit('complete');

  if (props.resetOnComplete) {
    resetHoldState(true);
    hasCompleted.value = false;
    setProgress(normalizedInitialProgress.value);
  }
}

function updateHoldProgress() {
  if (!isHolding.value) {
    return;
  }

  const elapsed = getCurrentTime() - holdStartedAt;
  const initialProgress = normalizedInitialProgress.value;
  const nextProgress = Math.min(100, initialProgress + (elapsed / holdDuration) * (100 - initialProgress));

  setProgress(nextProgress);

  if (nextProgress >= 100) {
    return;
  }

  progressFrame.request(updateHoldProgress);
}

function beginHold() {
  if (isHolding.value) {
    return;
  }

  progressFrame.cancel();

  isHolding.value = true;
  isProgressActive.value = true;
  hasCompleted.value = false;
  setProgress(normalizedInitialProgress.value);
  holdStartedAt = getCurrentTime();
  holdDuration = normalizedFillDuration.value;

  if (props.startSound !== null) {
    play(props.startSound);
  }

  scheduleProgressSound();
  holdCompleteTimer.start(completeHold, holdDuration);
  progressFrame.request(updateHoldProgress);
}

function scheduleHold() {
  holdStartTimer.cancel();

  const delay = normalizedHoldStartDelay.value;

  if (delay === 0) {
    beginHold();
    return;
  }

  holdStartTimer.start(beginHold, delay);
}

function animateReleaseProgress() {
  const startProgress = normalizedProgress.value;
  const finishProgress = normalizedInitialProgress.value;
  const duration = normalizedReleaseDuration.value;

  if (startProgress <= finishProgress || duration <= 0) {
    setProgress(finishProgress);
    isProgressActive.value = false;
    return;
  }

  const releaseStartedAt = getCurrentTime();

  function updateReleaseProgress() {
    const elapsed = getCurrentTime() - releaseStartedAt;
    const releaseProgress = Math.min(1, elapsed / duration);
    const nextProgress = finishProgress + (startProgress - finishProgress) * (1 - releaseProgress);

    setProgress(nextProgress);

    if (releaseProgress >= 1) {
      setProgress(finishProgress);
      isProgressActive.value = false;
      return;
    }

    progressFrame.request(updateReleaseProgress);
  }

  progressFrame.request(updateReleaseProgress);
}

function releasePointerCapture() {
  const pointerId = activePointerId;
  const pointerTarget = activePointerTarget;

  activePointerId = undefined;
  activePointerTarget = undefined;
  cursor.release();

  if (
    pointerId === undefined ||
    pointerTarget === undefined ||
    typeof pointerTarget.hasPointerCapture !== 'function' ||
    typeof pointerTarget.releasePointerCapture !== 'function'
  ) {
    return;
  }

  if (!pointerTarget.hasPointerCapture(pointerId)) {
    return;
  }

  pointerTarget.releasePointerCapture(pointerId);
}

function resetHoldState(isImmediate = false) {
  const wasCompleted = hasCompleted.value;
  const shouldAnimateRelease = !isImmediate && !wasCompleted && progress.value > normalizedInitialProgress.value;

  holdStartTimer.cancel();
  holdCompleteTimer.cancel();
  progressFrame.cancel();
  stopProgressSound(isImmediate);

  isHolding.value = false;
  activeInputKey = undefined;

  releasePointerCapture();

  if (wasCompleted) {
    isProgressActive.value = false;
    return;
  }

  hasCompleted.value = false;

  if (shouldAnimateRelease) {
    animateReleaseProgress();
    return;
  }

  setProgress(normalizedInitialProgress.value);
  isProgressActive.value = false;
}

function handleInput(event: iInputTargetEvent) {
  const input = event.input;
  if (input.source === 'wheel') return;
  const key = input.source === 'keyboard' ? `keyboard:${input.control}` : `pointer:${input.pointerId}`;

  if (event.phase === 'press') {
    if (props.disabled || activeInputKey !== undefined || (input.source !== 'keyboard' && !input.isPrimary)) return;

    activeInputKey = key;
    if (input.source !== 'keyboard') {
      setHoldStartPosition(input.position.x, input.position.y);
      const target = rootElement.value;
      if (target && typeof target.setPointerCapture === 'function') {
        target.setPointerCapture(input.pointerId);
        activePointerId = input.pointerId;
        activePointerTarget = target;
        if (input.source === 'mouse' || input.source === 'pen') {
          cursor.claim({ gesture: 'hold', pointerId: input.pointerId, target });
        }
      }
    }
    scheduleHold();
    return;
  }

  if (activeInputKey !== key) return;
  if (event.phase === 'move' && input.source !== 'keyboard') {
    if (hasExceededMoveThreshold(input.position.x, input.position.y)) resetHoldState();
  } else if (event.phase === 'release' || event.phase === 'cancel') {
    resetHoldState();
  }
}

useInputTarget(rootElement, inputAction, handleInput);

watch(
  () => props.disabled,
  (disabled) => {
    if (disabled && activeInputKey !== undefined) resetHoldState();
  },
  { flush: 'sync' },
);

function handleLostPointerCapture(event: PointerEvent) {
  if (activePointerId === event.pointerId) resetHoldState();
}

onBeforeUnmount(() => {
  resetHoldState(true);
});
</script>

<template>
  <div
    ref="rootElement"
    v-bind="{
      [Input.Attributes.Focus]: inputFocus ? '' : null,
      [Input.Attributes.FocusDisabled]: inputFocus && disabled && props.input?.focus !== true ? '' : null,
    }"
    :tabindex="inputFocus && !disabled ? 0 : -1"
    class="app-hold-action"
    :data-cursor="disabled ? 'disabled' : 'pointer'"
    :style="holdActionStyle"
    @lostpointercapture="handleLostPointerCapture"
    @keydown.space.prevent
    @contextmenu.prevent
  >
    <slot :is-holding="isHolding" :is-progress-active="isProgressActive" :is-complete="hasCompleted" />
  </div>
</template>

<style scoped>
.app-hold-action {
  display: inline-flex;
  width: var(--cp-hold-action-width);
  max-width: var(--cp-hold-action-max-width);
  min-width: 0;
  touch-action: none;
  -webkit-touch-callout: none;
}
</style>
