import type { iLoopTime } from './time.types';

// Account for rounding of one second split across frames. Never borrow a meaningful part of a short tick.
const TIME_TOLERANCE = Number.EPSILON * 8;

export const createLoopTime = (tickRate: number): iLoopTime => {
  const deltaTime = 1 / tickRate;

  if (!Number.isFinite(tickRate) || tickRate <= 0 || !Number.isFinite(deltaTime)) {
    throw new RangeError('Invalid tick rate');
  }

  const tolerance = Math.min(deltaTime * 1e-9, TIME_TOLERANCE * Math.max(1, deltaTime));
  let pendingSeconds = 0;
  let roundingError = 0;
  let tick = 0;

  // Compensated summation in seconds avoids rounding each frame to fractional ticks.
  const accumulate = (elapsed: number): void => {
    const adjusted = elapsed - roundingError;
    const next = pendingSeconds + adjusted;

    if (!Number.isFinite(next) || next * tickRate > Number.MAX_SAFE_INTEGER)
      throw new RangeError('Pending loop time exceeds the supported range');

    roundingError = next - pendingSeconds - adjusted;
    pendingSeconds = next;
  };
  const clearPendingTime = (): void => {
    pendingSeconds = 0;
    roundingError = 0;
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
    hasPendingTick: () => pendingSeconds >= deltaTime - tolerance,
    consumeTick: () => {
      accumulate(-deltaTime);

      if (pendingSeconds <= 0) clearPendingTime();
    },
    clearPendingTime,
    getPendingTime: () => pendingSeconds,
    getTick: () => tick,
    getElapsedTime: () => tick * deltaTime,
    getNextTick,
    completeTick: () => {
      tick = getNextTick();
    },
  };
};
