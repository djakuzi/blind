import { createInputEventBus } from './events/eventBus';
import { createInputContexts } from './contexts/contexts';
import { createKeyboardSource } from './sources/keyboard/keyboard';
import { createPointerSource } from './sources/pointer/pointer';
import { createWheelSource } from './sources/wheel/wheel';
import type { iInputState, tInputEvent } from './type';

export function createInput() {
  const events = createInputEventBus();
  const contexts = createInputContexts();
  let isStarted = false;

  function emit(event: tInputEvent) {
    contexts.handleInput(event);
    events.emit(event);
  }

  const keyboard = createKeyboardSource(emit);
  const pointer = createPointerSource(emit);
  const wheel = createWheelSource(emit);

  function reset() {
    keyboard.reset();
    pointer.reset();
  }

  function handleVisibilityChange() {
    if (document.hidden) reset();
  }

  function start() {
    if (isStarted || typeof window === 'undefined' || typeof document === 'undefined') return;
    isStarted = true;
    window.addEventListener('keydown', contexts.handleFocusNavigation, true);
    window.addEventListener('pointerover', contexts.handlePointerFocus, true);
    window.addEventListener('pointerout', contexts.handlePointerFocusLeave, true);
    window.addEventListener('pointerdown', contexts.handlePointerFocus, true);
    document.addEventListener('focusin', contexts.handleFocusChange, true);
    keyboard.start();
    pointer.start();
    wheel.start();
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  function stop() {
    if (!isStarted) return;
    isStarted = false;
    window.removeEventListener('keydown', contexts.handleFocusNavigation, true);
    window.removeEventListener('pointerover', contexts.handlePointerFocus, true);
    window.removeEventListener('pointerout', contexts.handlePointerFocusLeave, true);
    window.removeEventListener('pointerdown', contexts.handlePointerFocus, true);
    document.removeEventListener('focusin', contexts.handleFocusChange, true);
    wheel.stop();
    window.removeEventListener('blur', reset);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    keyboard.stop();
    pointer.stop();
    contexts.clearHoverFocus();
  }

  function getState(): iInputState {
    return { pressedKeys: keyboard.getPressedKeys(), pointers: pointer.getPointers() };
  }

  return {
    start,
    stop,
    subscribe: events.subscribe,
    getState,
    createContext: contexts.createContext,
    setActiveContext: contexts.setActiveContext,
    getActiveContext: contexts.getActiveContext,
    openLayer: contexts.openLayer,
    getActiveLayer: contexts.getActiveLayer,
    getFocusableElements: contexts.getFocusableElements,
    subscribeAction: contexts.subscribeAction,
    registerTarget: contexts.registerTarget,
  };
}
