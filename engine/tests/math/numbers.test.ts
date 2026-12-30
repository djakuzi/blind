import { math } from '@blind/engine';
import { assert, test } from 'vitest';
import { close } from '../helpers/close';

const { Angle, Scalar } = math;

// Проверяет: выход за границы → clamp ограничивает значение, lerp допускает экстраполяцию.
test('clamping and extrapolation', () => {
  assert.equal(Scalar.clamp(-2, 0, 1), 0);
  assert.equal(Scalar.clamp(2, 0, 1), 1);
  assert.equal(Scalar.lerp(1, 5, 1.5), 7);
  assert.equal(Scalar.inverseLerp(2, 2, 3), 0);
});

// Проверяет: переход через ноль и разворот → выбирается кратчайшая дуга с приоритетом −π.
test('angle wrapping and half-turn ties', () => {
  close(Angle.normalize(-Math.PI / 2), Math.PI * 1.5);
  close(Angle.difference(2 * Math.PI - 0.1, 0.1), 0.2);
  close(Angle.normalizeSigned(Math.PI), -Math.PI);
  close(Angle.difference(0, Math.PI), -Math.PI);
});
