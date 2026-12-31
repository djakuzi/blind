import { render } from '@blind/engine/render';
import type { tRenderObject } from '@blind/engine/render';
import { assert, test } from 'vitest';

const { Mesh } = render.objects;
const geometry = render.geometry.Box.create({ width: 2, height: 2, depth: 2 });
const material = render.materials.Basic.create({ color: '#ff0000' });

// Проверяет: два куба → общие форма и материал, положение по умолчанию и сохранение в JSON.
test('meshes share geometry and material and serialize with an identity transform', () => {
  const cube: tRenderObject = Mesh.create({ id: 1, geometry, material });
  const other = Mesh.create({ id: 2, geometry, material, position: { x: 4, y: 0, z: 0 } });

  for (const mesh of [cube, other]) {
    assert.strictEqual(mesh.geometry, geometry);
    assert.strictEqual(mesh.material, material);
  }

  assert.deepEqual(cube, {
    type: 'mesh',
    id: 1,
    geometry,
    material,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(cube)), cube);
});

// Проверяет: изменение исходных векторов → положение, поворот и масштаб объекта остаются неизменными.
test('mesh snapshots transform vectors without freezing the inputs', () => {
  const position = { x: -1, y: 2, z: 3 };
  const rotation = { x: 0, y: Math.PI / 2, z: -0.5 };
  const scale = { x: 0.5, y: 2, z: 3 };
  const mesh = Mesh.create({ id: 1, geometry, material, position, rotation, scale });

  for (const value of [mesh, mesh.position, mesh.rotation, mesh.scale]) assert.isTrue(Object.isFrozen(value));

  position.x = 2;
  rotation.y = 0;
  scale.z = 1;
  assert.deepEqual(mesh.position, { x: -1, y: 2, z: 3 });
  assert.deepEqual(mesh.rotation, { x: 0, y: Math.PI / 2, z: -0.5 });
  assert.deepEqual(mesh.scale, { x: 0.5, y: 2, z: 3 });
});

// Проверяет: некорректный ID, координата или масштаб → фабрика отклоняет описание.
test('mesh rejects invalid identifiers, non-finite transforms and non-positive scale', () => {
  for (const id of [0, -1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => Mesh.create({ id, geometry, material }), RangeError);
  }

  for (const axis of ['x', 'y', 'z']) {
    for (const invalid of [NaN, Infinity, -Infinity, 0, -1]) {
      const vector = { x: 1, y: 1, z: 1, [axis]: invalid };
      assert.throws(() => Mesh.create({ id: 1, geometry, material, scale: vector }), RangeError);

      if (!Number.isFinite(invalid)) {
        assert.throws(() => Mesh.create({ id: 1, geometry, material, position: vector }), RangeError);
        assert.throws(() => Mesh.create({ id: 1, geometry, material, rotation: vector }), RangeError);
      }
    }
  }
});

// Проверяет: данные из JSON → неизменяемые копии с повторной проверкой формы и материала.
test('meshes validate and snapshot external geometry and material descriptions', () => {
  const sphere = render.geometry.Sphere.create({ radius: 2 });
  const plane = render.geometry.Plane.create({ width: 3, height: 4 });

  for (const shape of [geometry, sphere, plane]) {
    const source = JSON.parse(JSON.stringify({ id: 1, geometry: shape, material }));
    const mesh = Mesh.create(source);

    assert.notStrictEqual(mesh.geometry, source.geometry);
    assert.notStrictEqual(mesh.material, source.material);
    assert.isTrue(Object.isFrozen(mesh.geometry));
    assert.isTrue(Object.isFrozen(mesh.material));
    assert.deepEqual(mesh.geometry, shape);
    assert.deepEqual(mesh.material, material);
  }

  const invalidBox = Object.freeze({ ...geometry, width: -1 });
  assert.throws(() => Mesh.create({ id: 1, geometry: invalidBox, material }), RangeError);
  assert.throws(() => Mesh.create({ id: 1, geometry, material: { ...material, opacity: 2 } }), RangeError);
});
