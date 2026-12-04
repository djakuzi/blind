import type { iPointerInputEvent, tInputEventName } from '../../type';

type tPointerIdentity = Pick<iPointerInputEvent, 'pointerId' | 'pointerType' | 'isPrimary'>;

export function createPointerSource(emit: (event: iPointerInputEvent) => void) {
  const active = new Map<number, iPointerInputEvent>();

  function handleEvent(event: MouseEvent, name: Exclude<tInputEventName, 'wheel'>, pointer: tPointerIdentity) {
    const { pointerType, pointerId, isPrimary } = pointer;
    const source = pointerType === 'mouse' || pointerType === 'touch' || pointerType === 'pen' ? pointerType : 'unknown';
    const controls = ['left', 'middle', 'right', 'back', 'forward'] as const;
    const input: iPointerInputEvent = {
      source,
      name,
      pointerId,
      pointerType,
      isPrimary,
      position: { x: event.clientX, y: event.clientY },
      control: source === 'mouse' ? (controls[event.button] ?? null) : null,
      button: event.button,
      buttons: event.buttons,
      target: event.target,
    };

    if (name === 'cancel' || (name === 'release' && event.buttons === 0)) {
      active.delete(pointerId);
    } else if (name === 'press' || active.has(pointerId)) {
      active.set(pointerId, input);
    }
    emit(input);
  }

  const handleDown = (event: PointerEvent) => handleEvent(event, 'press', event);
  const handleCancel = (event: PointerEvent) => handleEvent(event, 'cancel', event);

  function handleMove(event: PointerEvent) {
    const released = event.pointerType === 'mouse' && event.buttons === 0 && active.has(event.pointerId);
    handleEvent(event, released ? 'release' : 'move', event);
  }

  function handleUp(event: PointerEvent) {
    if (event.pointerType === 'mouse' && !active.has(event.pointerId)) {
      return;
    }

    handleEvent(event, 'release', event);
  }

  function handleMouseUp(event: MouseEvent) {
    if (event.buttons !== 0) {
      return;
    }

    // The normal pointerup path has already removed the mouse if it was delivered.
    for (const pointer of active.values()) {
      if (pointer.source === 'mouse') {
        handleEvent(event, 'release', pointer);
        return;
      }
    }
  }

  function reset() {
    const events = [...active.values()];
    active.clear();
    for (const event of events) emit({ ...event, name: 'cancel', buttons: 0 });
  }

  function start() {
    window.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('mouseup', handleMouseUp, true);
    window.addEventListener('pointercancel', handleCancel);
  }

  function stop() {
    window.removeEventListener('pointerdown', handleDown);
    window.removeEventListener('pointermove', handleMove);
    window.removeEventListener('pointerup', handleUp);
    window.removeEventListener('mouseup', handleMouseUp, true);
    window.removeEventListener('pointercancel', handleCancel);
    reset();
  }

  return { start, stop, reset, getPointers: () => [...active.values()].map((event) => ({ ...event, position: { ...event.position } })) };
}
