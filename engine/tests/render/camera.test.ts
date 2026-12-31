import { render } from '@blind/engine/render';
import type { tRenderCamera } from '@blind/engine/render';
import { assert, test } from 'vitest';

const { Perspective, Orthographic } = render.camera;
const view = { position: { x: 0, y: 0, z: 10 }, target: { x: 0, y: 0, z: 0 } };

// Проверяет: минимальные параметры → у каждой проекции свои значения по умолчанию и плоское описание в JSON.
test('camera descriptions have projection-specific defaults and serialize to JSON', () => {
  const cameras: tRenderCamera[] = [Perspective.create(view), Orthographic.create(view)];
  const common = { ...view, up: { x: 0, y: 1, z: 0 }, far: 1000 };

  assert.deepEqual(cameras, [
    { ...common, type: 'perspective', near: 0.1, fov: Math.PI / 3 },
    { ...common, type: 'orthographic', near: 0, viewHeight: 10 },
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(cameras)), cameras);
});

// Проверяет: вертикальный взгляд → верх кадра направлен вдоль Z, явный up имеет приоритет.
test('vertical cameras use a stable up axis unless explicitly supplied', () => {
  const position = { x: 3, y: 10, z: -2 };
  const target = { x: 3, y: 0, z: -2 };
  const up = { x: 2, y: 0, z: 0 };

  for (const camera of [Perspective, Orthographic]) {
    assert.deepEqual(camera.create({ position, target }).up, { x: 0, y: 0, z: -1 });
    assert.deepEqual(camera.create({ position: target, target: position }).up, { x: 0, y: 0, z: 1 });
    assert.deepEqual(camera.create({ position, target, up }).up, up);
  }
});

// Проверяет: явные настройки и изменение входных векторов → камеры сохраняют независимые неизменяемые копии.
test('both projections preserve custom settings and snapshot all input vectors', () => {
  const position = { x: 1, y: 2, z: 3 };
  const target = { x: 0, y: 1, z: 0 };
  const up = { x: -1, y: 2, z: 0 };
  const options = { position, target, up, near: 0.5, far: 40 };
  const perspective = Perspective.create({ ...options, fov: Math.PI / 2 });
  const orthographic = Orthographic.create({ ...options, viewHeight: 6.5 });

  position.x = 9;
  target.z = 8;
  up.y = 7;

  assert.equal(perspective.fov, Math.PI / 2);
  assert.equal(orthographic.viewHeight, 6.5);

  for (const camera of [perspective, orthographic]) {
    for (const value of [camera, camera.position, camera.target, camera.up]) assert.isTrue(Object.isFrozen(value));

    assert.deepEqual(camera.position, { x: 1, y: 2, z: 3 });
    assert.deepEqual(camera.target, { x: 0, y: 1, z: 0 });
    assert.deepEqual(camera.up, { x: -1, y: 2, z: 0 });
    assert.equal(camera.near, 0.5);
    assert.equal(camera.far, 40);
  }
});

// Проверяет: вырожденный базис или неконечные координаты → камера отклоняет параметры.
test('both cameras reject degenerate directions and non-finite vectors', () => {
  for (const camera of [Perspective, Orthographic]) {
    assert.throws(() => camera.create({ ...view, target: { ...view.position } }), RangeError);

    for (const z of [-2, 0, 3]) {
      assert.throws(() => camera.create({ ...view, up: { x: 0, y: 0, z } }), RangeError);
    }

    for (const field of ['position', 'target', 'up']) {
      assert.throws(() => camera.create({ ...view, [field]: { x: NaN, y: 1, z: 0 } }), RangeError);
      assert.throws(() => camera.create({ ...view, [field]: { x: 0, y: 1, z: Infinity } }), RangeError);
    }
  }
});

// Проверяет: неверные границы проекции → недопустимые расстояния, углы и высоты отклоняются.
test('projection parameters and clipping planes respect their limits', () => {
  for (const invalid of [-1, NaN, Infinity, -Infinity]) {
    for (const camera of [Perspective, Orthographic]) {
      assert.throws(() => camera.create({ ...view, near: invalid }), RangeError);
      assert.throws(() => camera.create({ ...view, far: invalid }), RangeError);
    }
  }

  for (const camera of [Perspective, Orthographic]) {
    for (const far of [1, 2]) assert.throws(() => camera.create({ ...view, near: 2, far }), RangeError);
  }

  assert.throws(() => Perspective.create({ ...view, near: 0 }), RangeError);

  for (const invalid of [0, -1, NaN, Infinity]) {
    assert.throws(() => Perspective.create({ ...view, fov: invalid }), RangeError);
    assert.throws(() => Orthographic.create({ ...view, viewHeight: invalid }), RangeError);
  }

  for (const fov of [Math.PI, Math.PI * 2]) assert.throws(() => Perspective.create({ ...view, fov }), RangeError);
});

// Проверяет: погрешность около вертикали → сохранённую камеру можно повторно создать с тем же направлением верха.
test('an almost vertical camera can be restored from its own description', () => {
  const position = { x: 0, y: 1, z: Number.EPSILON };
  const target = { x: 0, y: 0, z: 0 };

  for (const camera of [Perspective, Orthographic]) {
    const original = camera.create({ position, target });
    assert.deepEqual(camera.create(JSON.parse(JSON.stringify(original))), original);
  }
});
