/** Runs one synchronous simulation step. Time is provided in seconds. */
export type tLoopTick = (deltaTime: number, tick: number) => undefined;
