export interface iLoopTime {
  readonly deltaTime: number;
  accumulate(deltaTime: number): void;
  hasPendingTick(): boolean;
  consumeTick(): void;
  clearPendingTime(): void;
  getPendingTime(): number;
  getTick(): number;
  getElapsedTime(): number;
  getNextTick(): number;
  completeTick(): void;
}
