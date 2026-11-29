import type { iPointerInputEvent, tInputEventName } from '../../type';

export function createPointerSource(emit: (event: iPointerInputEvent) => void) {
  const active = new Map<number, iPointerInputEvent>();

  function handleEvent(event: PointerEvent, name: Exclude<tInputEventName, 'wheel'>) {
    const source =
      event.pointerType === 'mouse' || event.pointerType === 'touch' || event.pointerType === 'pen' ? event.pointerType : 'unknown';
    const controls = ['left', 'middle', 'right', 'back', 'forward'] as const;
    const input: iPointerInputEvent = {
      source,
      name,
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      isPrimary: event.isPrimary,
      position: { x: event.clientX, y: event.clientY },
      control: source === 'mouse' ? (controls[event.button] ?? null) : null,
      button: event.button,
      buttons: event.buttons,
      target: event.target,
    };

    if (name === 'cancel' || (name === 'release' && event.buttons === 0)) {
      active.delete(event.pointerId);
    } else if (name === 'press' || active.has(event.pointerId)) {
      active.set(event.pointerId, input);
    }
    emit(input);
  }

  const handleDown = (event: PointerEvent) => handleEvent(event, 'press');
  const handleMove = (event: PointerEvent) => handleEvent(event, 'move');
  const handleUp = (event: PointerEvent) => handleEvent(event, 'release');
  const handleCancel = (event: PointerEvent) => handleEvent(event, 'cancel');

  function reset() {
    const events = [...active.values()];
    active.clear();
    for (const event of events) emit({ ...event, name: 'cancel', buttons: 0 });
  }

  function start() {
    window.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
  }

  function stop() {
    window.removeEventListener('pointerdown', handleDown);
    window.removeEventListener('pointermove', handleMove);
    window.removeEventListener('pointerup', handleUp);
    window.removeEventListener('pointercancel', handleCancel);
    reset();
  }

  return { start, stop, reset, getPointers: () => [...active.values()].map((event) => ({ ...event, position: { ...event.position } })) };
}
