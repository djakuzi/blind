import { isWithinTolerance } from './tolerance';

export const moveTowards = (current: number, target: number, maxDelta: number): number => {
  const difference = target - current;

  if (isWithinTolerance(difference, maxDelta)) return target;

  return current + Math.sign(difference) * maxDelta;
};
