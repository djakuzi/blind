import type { iSystemContext, tSystem } from './system.types';

export const createSystemRunner = () => {
  const systems = new Set<tSystem>();
  let running = false;

  const assertIdle = (): void => {
    if (running) throw new Error('System runner is already executing');
  };

  const add = (system: tSystem): boolean => {
    assertIdle();
    if (systems.has(system)) return false;

    systems.add(system);

    return true;
  };

  const remove = (system: tSystem): boolean => {
    assertIdle();

    return systems.delete(system);
  };

  const run = (context: iSystemContext, deltaTime: number): void => {
    assertIdle();
    if (!Number.isFinite(deltaTime) || deltaTime < 0) throw new RangeError('Invalid system delta time');

    running = true;

    try {
      for (const system of systems) system(context, deltaTime);
    } finally {
      running = false;
    }
  };

  return { add, remove, run };
};
