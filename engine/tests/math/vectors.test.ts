import { math } from '@blind/engine';
import { assert, test } from 'vitest';

const { Vector2, Vector3 } = math;

// Проверяет: нулевой вектор → нормализация и вычисление угла остаются определёнными.
test('zero vectors', () => {
  const zero = Vector2.create();
  assert.deepEqual(Vector2.normalize(zero), zero);
  assert.equal(Vector2.angleBetween(zero, Vector2.create(1, 2)), Math.PI / 2);
  assert.deepEqual(Vector3.normalize(Vector3.create()), Vector3.create());
});

// Проверяет: изменение порядка векторов → меняется знак векторного произведения.
test('oriented cross products', () => {
  const x = Vector2.create(1),
    y = Vector2.create(0, 1);
  assert.equal(Vector2.cross(x, y), 1);
  assert.equal(Vector2.cross(y, x), -1);
  assert.deepEqual(Vector3.cross(Vector3.create(1), Vector3.create(0, 1)), Vector3.create(0, 0, 1));
});

// Проверяет: out совпадает со вторым аргументом → меняется только выбранный объект.
test('aliased vector output', () => {
  const a = Vector3.create(1, 2, 3),
    b = Vector3.create(2, 3, 4);
  const expected = Vector3.addScaled(a, b, 2);
  assert.deepEqual(b, Vector3.create(2, 3, 4));
  assert.equal(Vector3.addScaled(a, b, 2, b), b);
  assert.deepEqual(b, expected);
  assert.deepEqual(a, Vector3.create(1, 2, 3));
});

// Проверяет: нечисловая или бесконечная координата → вектор отклоняется.
test('finite coordinates', () => {
  assert.isTrue(Vector3.isFinite(Vector3.create(1, 2, 3)));
  for (const vector of [Vector3.create(NaN), Vector3.create(0, Infinity), Vector3.create(0, 0, -Infinity)])
    assert.isFalse(Vector3.isFinite(vector));
});
