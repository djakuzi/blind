import type { iLoopTime } from './time.types';

const TICK_TOLERANCE = Number.EPSILON * 8;

export const createLoopTime = (tickRate: number): iLoopTime => {
  const deltaTime = 1 / tickRate;
  if (!Number.isFinite(tickRate) || tickRate <= 0 || !Number.isFinite(deltaTime)) {
    throw new RangeError('Invalid tick rate');
  }

  let pendingTicks = 0;
  let tick = 0;

  const accumulate = (elapsed: number): void => {
    const next = pendingTicks + elapsed * tickRate;
    if (!Number.isFinite(next) || next > Number.MAX_SAFE_INTEGER || !Number.isFinite(next * deltaTime)) {
      throw new RangeError('Pending loop time exceeds the supported range');
    }

    pendingTicks = next;
  };

  const getNextTick = (): number => {
    const next = tick + 1;
    if (!Number.isSafeInteger(next) || !Number.isFinite(next * deltaTime)) {
      throw new RangeError('Loop tick limit reached');
    }

    return next;
  };

  return {
    deltaTime,
    accumulate,
    hasPendingTick: () => pendingTicks >= 1 - TICK_TOLERANCE,
    consumeTick: () => {
      pendingTicks = Math.max(0, pendingTicks - 1);
    },
    clearPendingTime: () => {
      pendingTicks = 0;
    },
    getPendingTime: () => pendingTicks * deltaTime,
    getTick: () => tick,
    getElapsedTime: () => tick * deltaTime,
    getNextTick,
    completeTick: () => {
      tick = getNextTick();
    },
  };
};
