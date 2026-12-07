import type { tLoopState } from '../lifecycle/lifecycle.types';
import type { tLoopTick } from '../tick/tick.types';

export interface iLoopOptions {
  readonly tickRate?: number;
  readonly maxTicksPerUpdate?: number;
  readonly onTick: tLoopTick;
}

export interface iLoop {
  start(): void;
  stop(): void;
  pause(): void;
  resume(): void;
  update(deltaTime: number): void;
  step(): void;
  getState(): tLoopState;
  getTick(): number;
  getElapsedTime(): number;
  getDeltaTime(): number;
  getPendingTime(): number;
  dispose(): void;
}
