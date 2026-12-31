import { render } from '@blind/engine/render';
import type { tRenderGeometry } from '@blind/engine/render';
import { assert, test } from 'vitest';

const { Box, Sphere, Plane } = render.geometry;

// Проверяет: общие входные данные → каждая форма сохраняет только свои размеры и проходит сериализацию.
test('geometry descriptions contain only the primitive type and its dimensions', () => {
  const options = { width: 1.5, height: 2.25, depth: 3.75, radius: 0.5, color: 'red' };
  const original = { ...options };
  const shapes: tRenderGeometry[] = [Box.create(options), Sphere.create(options), Plane.create(options)];

  assert.deepEqual(options, original);
  assert.deepEqual(shapes, [
    { type: 'box', width: 1.5, height: 2.25, depth: 3.75 },
    { type: 'sphere', radius: 0.5 },
    { type: 'plane', width: 1.5, height: 2.25 },
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(shapes)), shapes);
});

// Проверяет: повторное создание и изменение входных данных → описания независимы и неизменяемы.
test('each factory returns a fresh frozen description without freezing the input', () => {
  const options = { width: 1, height: 2, depth: 3, radius: 4 };
  const box = Box.create(options);
  const sphere = Sphere.create(options);
  const plane = Plane.create(options);

  assert.notStrictEqual(box, Box.create(options));
  assert.notStrictEqual(sphere, Sphere.create(options));
  assert.notStrictEqual(plane, Plane.create(options));

  for (const shape of [box, sphere, plane]) assert.isTrue(Object.isFrozen(shape));

  options.width = 5;
  options.radius = 6;
  assert.equal(box.width, 1);
  assert.equal(plane.width, 1);
  assert.equal(sphere.radius, 4);
});

// Проверяет: недопустимое значение любого размера → фабрика отклоняет описание.
test('all dimensions must be finite and positive', () => {
  for (const invalid of [0, -1, NaN, Infinity, -Infinity]) {
    assert.throws(() => Box.create({ width: invalid, height: 1, depth: 1 }), RangeError);
    assert.throws(() => Box.create({ width: 1, height: invalid, depth: 1 }), RangeError);
    assert.throws(() => Box.create({ width: 1, height: 1, depth: invalid }), RangeError);
    assert.throws(() => Sphere.create({ radius: invalid }), RangeError);
    assert.throws(() => Plane.create({ width: invalid, height: 1 }), RangeError);
    assert.throws(() => Plane.create({ width: 1, height: invalid }), RangeError);
  }
});
