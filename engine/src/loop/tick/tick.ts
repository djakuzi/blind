import type { iLoopTime } from '../time/time.types';
import type { tLoopTick } from './tick.types';

export const createTickRunner = (time: iLoopTime, onTick: tLoopTick, maxTicksPerUpdate: number) => {
  if (!Number.isSafeInteger(maxTicksPerUpdate) || maxTicksPerUpdate <= 0) {
    throw new RangeError('Invalid maximum ticks per update');
  }

  let callback: tLoopTick | undefined = onTick;

  const step = (): void => {
    if (!callback) throw new Error('Tick runner is disposed');

    const result = callback(time.deltaTime, time.getNextTick());

    if (result !== undefined) throw new Error('Loop tick must complete synchronously without a return value');

    time.completeTick();
  };

  const run = (): void => {
    for (let count = 0; count < maxTicksPerUpdate && time.hasPendingTick(); count++) {
      step();
      time.consumeTick();
    }
  };

  return {
    step,
    run,
    dispose: () => {
      callback = undefined;
    },
  };
};
