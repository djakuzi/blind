import type { iKeyboardInputEvent } from '../../type';

export function createKeyboardSource(emit: (event: iKeyboardInputEvent) => void) {
  const pressed = new Map<string, iKeyboardInputEvent>();

  function handleKeyDown(event: KeyboardEvent) {
    if (event.repeat || pressed.has(event.code)) return;

    const input: iKeyboardInputEvent = { source: 'keyboard', name: 'press', control: event.code, key: event.key, target: event.target };
    pressed.set(event.code, input);
    emit(input);
  }

  function handleKeyUp(event: KeyboardEvent) {
    if (!pressed.has(event.code)) return;

    pressed.delete(event.code);
    emit({ source: 'keyboard', name: 'release', control: event.code, key: event.key, target: event.target });
  }

  function reset() {
    const events = [...pressed.values()];
    pressed.clear();
    for (const event of events) emit({ ...event, name: 'cancel' });
  }

  function start() {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
  }

  function stop() {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    reset();
  }

  return { start, stop, reset, getPressedKeys: () => [...pressed.keys()] };
}
