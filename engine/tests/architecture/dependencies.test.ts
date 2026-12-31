import { assert, test } from 'vitest';
import { edges } from './graph';

const allowed: Record<string, readonly string[]> = {
  'index.ts': ['math', 'ecs', 'loop', 'physics'],
  math: [],
  ecs: [],
  loop: [],
  physics: ['math', 'ecs'],
  render: ['math'],
};
const threeModules = new Set(['three/src/math/Vector2.js', 'three/src/math/Vector3.js', 'three/src/math/MathUtils.js']);

// Проверяет: импорты исходников и типов → соблюдаются границы подсистем и headless-режима.
test('headless dependencies use approved subsystem entries', () => {
  const violations = edges.filter(({ from, to, specifier }) => {
    const source = from.split('/')[0]!,
      target = to.split('/')[0]!;
    if (target === '..') {
      if (from.startsWith('render/renderer/')) return specifier !== 'three';
      return source !== 'math' || !threeModules.has(specifier);
    }
    if (source === target) return false;
    if (source === 'physics' && target === 'ecs' && !['components', 'motion', 'simulation'].includes(from.split('/')[1]!)) return true;
    return !allowed[source]?.includes(target) || specifier !== '#' + target || to !== target + '/index.ts';
  });
  assert.deepEqual(violations, []);
});
