import type { iWheelInputEvent } from '../../type';

export function createWheelSource(emit: (event: iWheelInputEvent) => void) {
  function handleWheel(event: WheelEvent) {
    emit({
      source: 'wheel',
      name: 'wheel',
      deltaX: event.deltaX,
      deltaY: event.deltaY,
      deltaMode: event.deltaMode,
      target: event.target,
      preventDefault: () => event.preventDefault(),
    });
  }

  function start() {
    window.addEventListener('wheel', handleWheel, { passive: false });
  }

  function stop() {
    window.removeEventListener('wheel', handleWheel);
  }

  return { start, stop };
}
