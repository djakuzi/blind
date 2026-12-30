import { assert } from 'vitest';

export const close = (actual: number, expected: number, epsilon = 1e-8) => assert.closeTo(actual, expected, epsilon);
