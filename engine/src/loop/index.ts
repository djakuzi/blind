import { createLoop } from './runtime/runtime';

export const loop = {
  createLoop,
};

export type { tLoopState } from './lifecycle/lifecycle.types';
export type { iLoop, iLoopOptions } from './runtime/runtime.types';
export type { tLoopTick } from './tick/tick.types';
