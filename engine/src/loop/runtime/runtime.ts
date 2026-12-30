import { createLoopLifecycle } from '../lifecycle/lifecycle';
import { createTickRunner } from '../tick/tick';
import { createLoopTime } from '../time/time';
import type { iLoop, iLoopOptions } from './runtime.types';

export const createLoop = ({ tickRate = 60, maxTicksPerUpdate = 5, onTick }: iLoopOptions): iLoop => {
  if (typeof onTick !== 'function') throw new TypeError('Loop tick callback is required');

  const time = createLoopTime(tickRate);
  const lifecycle = createLoopLifecycle();
  const runner = createTickRunner(time, onTick, maxTicksPerUpdate);
  let executing = false;

  const assertIdle = (): void => {
    if (executing) throw new Error('Loop is already executing');
  };

  const execute = (action: () => void): void => {
    executing = true;

    try {
      action();
    } catch (error) {
      lifecycle.stop();
      time.clearPendingTime();
      throw error;
    } finally {
      executing = false;
    }
  };

  const update = (deltaTime: number): void => {
    assertIdle();
    lifecycle.assertActive();

    if (!Number.isFinite(deltaTime) || deltaTime < 0) throw new RangeError('Invalid loop delta time');

    if (lifecycle.getState() !== 'running') return;

    time.accumulate(deltaTime);
    execute(runner.run);
  };

  const step = (): void => {
    assertIdle();
    lifecycle.assertActive();

    if (lifecycle.getState() === 'running') throw new Error('Cannot step a running loop');

    execute(runner.step);
  };

  return {
    start: () => {
      assertIdle();
      lifecycle.start();
    },
    stop: () => {
      assertIdle();
      lifecycle.stop();
      time.clearPendingTime();
    },
    pause: () => {
      assertIdle();
      lifecycle.pause();
    },
    resume: () => {
      assertIdle();
      lifecycle.resume();
    },
    update,
    step,
    getState: lifecycle.getState,
    getTick: time.getTick,
    getElapsedTime: time.getElapsedTime,
    getDeltaTime: () => time.deltaTime,
    getPendingTime: time.getPendingTime,
    dispose: () => {
      assertIdle();
      lifecycle.dispose();
      time.clearPendingTime();
      runner.dispose();
    },
  };
};
