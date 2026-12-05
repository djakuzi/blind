<script setup lang="ts">
import { onBeforeUnmount, onMounted, provide } from 'vue';
import { APP_CURSOR_CONTEXT } from '@/app/shared/composables/interaction/useAppCursor';
import { LibCursor } from '@/app/shared/lib/cursor';
import type { iCursorHover } from '@/app/shared/lib/cursor';
import { Input } from '@/core/input';
import type { iInputSubscription, tInputEvent } from '@/core/input';
import { LibScheduler } from '@/core/lib/scheduler';

interface iCursorPointer {
  id: number;
  x: number;
  y: number;
  buttons: number;
}

const DISABLED_TARGET = ':disabled, [aria-disabled="true"]';
const TEXT_TARGET =
  'input:not([type]), input:is([type="text"], [type="search"], [type="email"], [type="password"], [type="url"], [type="tel"], [type="number"]), textarea, [contenteditable="true"], [contenteditable="plaintext-only"]';
const ACTION_TARGET = 'button, a[href], summary';
const CURSOR_TARGET = `[data-cursor], ${DISABLED_TARGET}, ${TEXT_TARGET}, ${ACTION_TARGET}`;
const CURSOR_INPUT_EVENTS = ['press', 'move', 'release', 'cancel'] as const;

const refreshFrame = LibScheduler.createAnimationFrame();
let pointer: iCursorPointer | undefined;
let listeners: AbortController | undefined;
let observer: MutationObserver | undefined;
let inputSubscriptions: iInputSubscription[] = [];

const cursor = LibCursor.createController<Element>({
  onChange(value) {
    document.body.dataset.appCursor = value;
  },
  isTargetConnected: (target) => target.isConnected,
  refreshHoverOnIdle: () => refreshHover(),
});

function findHover(element: EventTarget | null): iCursorHover | undefined {
  const target = element instanceof Element ? element.closest(CURSOR_TARGET) : null;
  if (!target) {
    return undefined;
  }

  const declared = target.getAttribute('data-cursor');
  if (target.matches(DISABLED_TARGET) || declared === 'disabled') {
    return { cursor: 'disabled' };
  }

  const cursorOnMove = target.getAttribute('data-cursor-motion') === 'grab' ? 'grab' : undefined;

  if (declared === 'default' || declared === 'pointer' || declared === 'text' || declared === 'grab') {
    return { cursor: declared, cursorOnMove };
  }

  if (target.matches(TEXT_TARGET)) {
    return { cursor: 'text', cursorOnMove };
  }

  return { cursor: target.matches(ACTION_TARGET) ? 'pointer' : 'default', cursorOnMove };
}

function getHoverAt(position: iCursorPointer | undefined) {
  return findHover(position ? document.elementFromPoint(position.x, position.y) : null);
}

function refreshHover() {
  cursor.setHover(pointer, getHoverAt(pointer));
}

function scheduleRefresh() {
  if (pointer) {
    refreshFrame.request(refreshHover);
  }
}

provide(APP_CURSOR_CONTEXT, {
  claim(owner, request) {
    cursor.setHover(pointer, getHoverAt(pointer));
    cursor.claim(owner, request);
  },
  release(owner) {
    if (cursor.release(owner)) {
      refreshHover();
    }
  },
});

function handlePointerOver(event: PointerEvent) {
  if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
    return;
  }

  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, buttons: event.buttons };
  cursor.setHover(pointer, findHover(event.target));
}

function handleInput(event: tInputEvent) {
  if (event.source !== 'mouse' && event.source !== 'pen') {
    return;
  }

  const { pointerId, position, buttons, target } = event;
  pointer = { id: pointerId, x: position.x, y: position.y, buttons };

  switch (event.name) {
    case 'press':
      cursor.setHover(pointer, getHoverAt(pointer), 'stop');
      break;
    case 'move':
      cursor.setHover(pointer, findHover(target), event.source === 'mouse' ? 'move' : 'stop');
      break;
    case 'release':
    case 'cancel':
      cursor.endPointer(pointer, getHoverAt(pointer));
      break;
  }
}

function handlePointerOut(event: PointerEvent) {
  if (event.relatedTarget === null && pointer?.id === event.pointerId) {
    pointer = undefined;
    cursor.setHover(undefined, undefined, 'stop');
  }
}

function resetCursor() {
  pointer = undefined;
  cursor.reset();
}

onMounted(() => {
  listeners = new AbortController();
  const options = { capture: true, passive: true, signal: listeners.signal };
  inputSubscriptions = CURSOR_INPUT_EVENTS.map((event) => Input.subscribe(event, handleInput));
  window.addEventListener('pointerover', handlePointerOver, options);
  window.addEventListener('pointerout', handlePointerOut, options);
  window.addEventListener('blur', resetCursor, options);
  window.addEventListener('scroll', scheduleRefresh, options);
  window.addEventListener('resize', scheduleRefresh, options);

  observer = new MutationObserver(scheduleRefresh);
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributeFilter: ['data-cursor', 'data-cursor-motion', 'disabled', 'aria-disabled', 'contenteditable', 'href', 'inert', 'type'],
  });
  refreshHover();
});

onBeforeUnmount(() => {
  inputSubscriptions.forEach((subscription) => subscription.unsubscribe());
  listeners?.abort();
  observer?.disconnect();
  refreshFrame.cancel();
  cursor.reset();
  delete document.body.dataset.appCursor;
});
</script>

<template>
  <slot />
</template>
