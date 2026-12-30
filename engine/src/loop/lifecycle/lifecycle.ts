import type { tLoopState } from './lifecycle.types';

export const createLoopLifecycle = () => {
  let state: tLoopState = 'stopped';

  const assertActive = (): void => {
    if (state === 'disposed') throw new Error('Loop is disposed');
  };

  const transition = (from: tLoopState, to: tLoopState): void => {
    assertActive();

    if (state === to) return;

    if (state !== from) throw new Error(`Invalid loop transition: ${state} -> ${to}`);

    state = to;
  };

  return {
    getState: (): tLoopState => state,
    assertActive,
    start: () => transition('stopped', 'running'),
    pause: () => transition('running', 'paused'),
    resume: () => transition('paused', 'running'),
    stop: () => {
      assertActive();
      state = 'stopped';
    },
    dispose: () => {
      state = 'disposed';
    },
  };
};
