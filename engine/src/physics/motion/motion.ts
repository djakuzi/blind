import { system } from './system/system';

export const motion = {
  freeMotionSystem: system,
  /** @deprecated Use freeMotionSystem only in worlds without simulation.system. */
  system,
};

export { integrate } from './integration/integrate';
