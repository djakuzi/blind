import { physics } from '@blind/engine';
import { assert, test } from 'vitest';
import { v } from './fixtures/geometry';
const { Sphere, Box, Segment } = physics.geometry;

// Проверяет: граница и точка внутри → формы включают границу, ближайшая внутренняя точка сохраняется.
test('closed shapes and closest points', () => {
  const sphere = Sphere.create(v(), 2),
    box = Box.create(v(), v(2, 2, 2));
  assert.isTrue(Sphere.containsPoint(sphere, v(2)));
  assert.isTrue(Box.containsPoint(box, v(2, 2, 2)));
  assert.deepEqual(Sphere.closestPoint(sphere, v(1)), v(1));
  assert.deepEqual(Box.closestPoint(box, v(-2, 1, 3)), v(0, 1, 2));
});

// Проверяет: вырожденный отрезок и выход за его концы → проекция остаётся на отрезке.
test('segment endpoints and interpolation', () => {
  const segment = Segment.create(v(), v(4));
  assert.deepEqual(Segment.closestPoint(segment, v(7)), v(4));
  assert.deepEqual(Segment.pointAt(segment, 0.25), v(1));
  assert.deepEqual(Segment.closestPoint(Segment.create(v(3), v(3)), v()), v(3));
  assert.throws(() => Segment.pointAt(segment, 2), RangeError);
});

// Проверяет: неверный радиус, границы или координаты → фабрики отклоняют примитив.
test('invalid geometry', () => {
  assert.throws(() => Sphere.create(v(), -1), RangeError);
  assert.throws(() => Box.create(v(1), v()), RangeError);
  assert.throws(() => Segment.create(v(), v(Infinity)), RangeError);
});
