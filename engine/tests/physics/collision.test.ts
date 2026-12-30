import { assert, test } from 'vitest';
import { physics } from '@blind/engine';
import { close } from '../helpers/close';
import { v, sphere, box } from './fixtures/geometry';

const { bounds, broadPhase, filtering, narrowPhase, ccd } = physics.collision;

// Проверяет: Смещение формы и вложение → локальные координаты сохранены, глубина верна.
test('geometry, local offsets and containment', () => {
  const center = v(2);
  const local = sphere(center);
  center.x = 5;
  assert.deepEqual(bounds.worldShape(local, v(3)), sphere(v(5)));
  assert.equal(local.geometry.center.x, 2);
  const out = { normal: v(), depth: -1 };
  assert.equal(narrowPhase.sphereBox(local.geometry, box().geometry, out), out);
  assert.deepEqual(out, { normal: v(-1), depth: 0 });
  assert.equal(narrowPhase.sphereSphere(local.geometry, local.geometry)?.depth, 2);
  assert.equal(narrowPhase.boxBox(box().geometry, box(v(), v()).geometry)?.depth, 1);
});

// Проверяет: Одинаковые границы и вырожденные формы → пары совпадают с полным перебором.
test('sweep and prune matches brute force including zero size and ties', () => {
  let seed = 42;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % 15;
  const boxes = Array.from({ length: 200 }, () => {
    const p = v(random(), random(), random());
    return box(p, v(p.x + (random() % 4), p.y + (random() % 4), p.z + (random() % 4))).geometry;
  });
  const expected: [number, number][] = [];
  boxes.forEach((a, i) =>
    boxes.forEach((b, j) => {
      if (i < j && narrowPhase.boxBox(a, b)) expected.push([i, j]);
    }),
  );
  assert.deepEqual(broadPhase.pairs(boxes), expected);
});

// Проверяет: Разрешение только с одной стороны → пара исключена.
test('filtering requires mutual permission', () => {
  assert.equal(filtering.canCollide(), true);
  assert.equal(filtering.canCollide({ category: 2, mask: 1 }, { category: 1, mask: 0 }), false);
  assert.equal(filtering.canCollide({ category: 2, mask: 1 }, { category: 1, mask: 2 }), true);
});

// Проверяет: Встречное движение всех пар форм → найден первый контакт между тиками.
test('relative motion for all ordered pairs, both endpoints clear', () => {
  for (const a of [sphere, box])
    for (const b of [sphere, box]) {
      const hit = ccd.sweep(
        { shape: bounds.worldShape(a(), v(-10)), velocity: v(20) },
        { shape: bounds.worldShape(b(), v(10)), velocity: v(-20) },
        1,
      );
      assert.isNotNull(hit);
      close(hit.time, 0.45);
      close(hit.normal.x, 1);
    }
});

// Проверяет: Касание, угол и начальное вложение → различаются попадание и промах.
test('grazing, rounded corners and initial overlap', () => {
  const target = { shape: box() };
  assert.equal(ccd.sweep({ shape: sphere(v(-4, 1.8, 1.8)), velocity: v(8) }, target, 1), null);
  close(ccd.sweep({ shape: sphere(v(-4, 2)), velocity: v(8) }, target, 1)!.time, 3 / 8);
  close(ccd.sweep({ shape: sphere(v(-4, 2)), velocity: v(8) }, { shape: sphere() }, 1)!.time, 0.5);
  assert.equal(ccd.sweep({ shape: sphere() }, target, 0)?.depth, 2);
  assert.throws(() => ccd.sweep(target, target, -1), RangeError);
});

// Проверяет: Возврат к началу шага → разворот входит в границы и проверку контактов.
test('quadratic trajectory returns to start', () => {
  const a = { shape: sphere(), velocity: v(16), acceleration: v(-32) };
  assert.equal(bounds.sweptBounds(a.shape, a.velocity, a.acceleration, 1).max.x, 5);
  close(ccd.sweep(a, { shape: sphere(v(5)) }, 1)!.time, 0.25);
  close(ccd.sweep(a, { shape: sphere(v(6)) }, 1)!.time, 0.5);
});
