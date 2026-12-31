import { render } from '@blind/engine/render';
import { BoxGeometry, MeshBasicMaterial, OrthographicCamera, PerspectiveCamera, PlaneGeometry, SphereGeometry, Vector3 } from 'three';
import { assert, test, vi } from 'vitest';
import { close } from '../helpers/close';
import { createRendererFixture } from './fixtures/renderer';

const createWebGLRenderer = vi.hoisted(() => vi.fn());
vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof import('three')>()),
  WebGLRenderer: createWebGLRenderer,
}));

const setup = (size = {}) => {
  const fixture = createRendererFixture();
  createWebGLRenderer.mockReturnValueOnce(fixture.backend);

  return { ...fixture, renderer: render.create({ canvas: fixture.canvas, ...size }) };
};

const target = { x: 0, y: 0, z: 0 };
const perspective = render.camera.Perspective.create({ position: { x: 0, y: 0, z: 10 }, target, fov: Math.PI / 2 });
const geometry = render.geometry.Box.create({ width: 2, height: 3, depth: 4 });
const material = render.materials.Basic.create({ color: '#cf2153', opacity: 0.5 });
const cube = render.objects.Mesh.create({ id: 1, geometry, material });

// Проверяет: смена размера и камеры → обе проекции учитывают пропорции буфера, CSS остаётся у приложения.
test('renderer projects both cameras at the current canvas aspect', () => {
  const { renderer, canvas, backend, camera } = setup({ width: 800, height: 400 });
  renderer.render({ camera: perspective, objects: [] });
  const first = camera();
  assert.instanceOf(first, PerspectiveCamera);
  close(first.fov, 90);
  close(first.aspect, 2);
  assert.deepEqual(first.position.toArray(), [0, 0, 10]);

  renderer.resize(600, 400);
  assert.deepEqual([canvas.width, canvas.height], [600, 400]);
  assert.deepEqual(backend.setSize.mock.lastCall, [600, 400, false]);
  renderer.render({ camera: perspective, objects: [] });
  const resized = camera();
  assert.instanceOf(resized, PerspectiveCamera);
  resized.updateMatrixWorld();
  close(new Vector3(15, 0, 0).project(resized).x, 1);

  const top = render.camera.Orthographic.create({ position: { x: 0, y: 10, z: 0 }, target, viewHeight: 8 });
  renderer.render({ camera: top, objects: [] });
  const ortho = camera();
  assert.instanceOf(ortho, OrthographicCamera);
  ortho.updateMatrixWorld();
  const corner = new Vector3(6, 0, -4).project(ortho);
  close(corner.x, 1);
  close(corner.y, 1);
  renderer.dispose();
});

// Проверяет: движение и удаление по ID → меш сохраняется, общий ресурс освобождается только после последнего объекта.
test('renderer updates meshes by ID and releases shared resources after their last use', () => {
  const { renderer, meshes } = setup();
  const scene = render.scene.create();
  const draw = () => renderer.render({ camera: perspective, objects: scene.getObjects() });
  scene.add(cube);
  scene.add(render.objects.Mesh.create({ ...cube, id: 2 }));
  draw();

  const first = meshes()[0]!;
  const second = meshes()[1]!;
  assert.instanceOf(first.geometry, BoxGeometry);
  assert.instanceOf(first.material, MeshBasicMaterial);
  assert.equal(first.material.color.getHexString(), 'cf2153');
  assert.equal(first.material.opacity, 0.5);
  assert.isTrue(first.material.transparent);
  assert.strictEqual(first.geometry, second.geometry);
  assert.strictEqual(first.material, second.material);
  const releaseGeometry = vi.spyOn(first.geometry, 'dispose');
  const releaseMaterial = vi.spyOn(first.material, 'dispose');

  scene.remove(1);
  scene.update(
    render.objects.Mesh.create({
      ...cube,
      id: 2,
      position: { x: 1, y: 2, z: 3 },
      rotation: { x: 0, y: 0.5, z: 0 },
      scale: { x: 1, y: 2, z: 1 },
    }),
  );
  draw();
  assert.lengthOf(meshes(), 1);
  assert.strictEqual(meshes()[0], second);
  assert.deepEqual(second.position.toArray(), [1, 2, 3]);
  close(second.rotation.y, 0.5);
  assert.deepEqual(second.scale.toArray(), [1, 2, 1]);
  assert.equal(releaseGeometry.mock.calls.length, 0);
  assert.equal(releaseMaterial.mock.calls.length, 0);

  const opaque = render.materials.Basic.create({ color: '#ffffff' });
  scene.update(render.objects.Mesh.create({ id: 2, geometry: render.geometry.Sphere.create({ radius: 2 }), material: opaque }));
  scene.add(render.objects.Mesh.create({ id: 3, geometry: render.geometry.Plane.create({ width: 6, height: 4 }), material: opaque }));
  draw();
  assert.instanceOf(meshes()[0]!.geometry, SphereGeometry);
  assert.isFalse(meshes()[0]!.material.transparent);
  const plane = meshes()[1]!.geometry;
  assert.instanceOf(plane, PlaneGeometry);
  plane.computeBoundingBox();
  assert.deepEqual(plane.boundingBox!.getSize(new Vector3()).toArray(), [6, 4, 0]);
  assert.equal(releaseGeometry.mock.calls.length, 1);
  assert.equal(releaseMaterial.mock.calls.length, 1);

  scene.clear();
  draw();
  assert.isEmpty(meshes());
  renderer.dispose();
});

// Проверяет: дубликат ID или повреждённый JSON → кадр отклонён до изменения сцены.
test('invalid frames do not partially change the previous scene', () => {
  const { renderer, meshes, backend } = setup();
  renderer.render({ camera: perspective, objects: [cube] });
  const first = meshes()[0]!;
  const moved = render.objects.Mesh.create({ ...cube, position: { x: 7, y: 0, z: 0 } });
  const invalid = JSON.parse(JSON.stringify(cube));
  invalid.id = 2;
  invalid.geometry.width = -1;

  assert.throws(() => renderer.render({ camera: perspective, objects: JSON.parse('""') }), TypeError);
  assert.throws(() => renderer.render({ camera: perspective, objects: [moved, cube] }), RangeError);
  assert.throws(() => renderer.render({ camera: perspective, objects: [moved, invalid] }));
  assert.throws(() => renderer.render({ camera: { ...perspective, fov: 0 }, objects: [moved] }));
  assert.equal(backend.render.mock.calls.length, 1);
  assert.strictEqual(meshes()[0], first);
  assert.equal(first.position.x, 0);
  renderer.dispose();
});

// Проверяет: неверный размер и повторное освобождение → размер сохранён, ресурсы освобождены один раз, дальнейшие операции запрещены.
test('renderer validates dimensions and disposes active resources once', () => {
  const { renderer, backend, canvas, meshes } = setup();
  const frame = { camera: perspective, objects: [cube] };
  renderer.render(frame);
  const mesh = meshes()[0]!;
  const releaseGeometry = vi.spyOn(mesh.geometry, 'dispose');
  const releaseMaterial = vi.spyOn(mesh.material, 'dispose');

  for (const invalid of [0, -1, NaN, Infinity]) {
    assert.throws(() => renderer.resize(invalid, 400), RangeError);
    assert.throws(() => renderer.resize(600, invalid), RangeError);
  }

  assert.deepEqual([canvas.width, canvas.height], [320, 240]);
  renderer.dispose();
  renderer.dispose();
  assert.equal(backend.dispose.mock.calls.length, 1);
  assert.equal(releaseGeometry.mock.calls.length, 1);
  assert.equal(releaseMaterial.mock.calls.length, 1);
  assert.throws(() => renderer.render(frame));
  assert.throws(() => renderer.resize(600, 400));
});

// Проверяет: новый ID и те же параметры из JSON → ресурсы живут до пустого кадра только своего рендерера.
test('renderers reuse equivalent resources within one canvas but never share them across canvases', () => {
  const a = setup();
  const b = setup();
  const frame = { camera: perspective, objects: [cube] };

  a.renderer.render(frame);
  b.renderer.render(frame);
  const original = a.meshes()[0]!;
  const other = b.meshes()[0]!;
  const release = vi.spyOn(original.geometry, 'dispose');
  const releaseOther = vi.spyOn(other.geometry, 'dispose');
  assert.notStrictEqual(other.geometry, original.geometry);
  assert.notStrictEqual(other.material, original.material);

  const loaded = JSON.parse(JSON.stringify(frame));
  loaded.objects[0].id = 2;
  a.renderer.render(loaded);
  const replacement = a.meshes()[0]!;
  assert.notStrictEqual(replacement, original);
  assert.strictEqual(replacement.geometry, original.geometry);
  assert.strictEqual(replacement.material, original.material);
  assert.equal(release.mock.calls.length, 0);

  a.renderer.render({ camera: perspective, objects: [] });
  assert.equal(release.mock.calls.length, 1);
  a.renderer.render(frame);
  assert.notStrictEqual(a.meshes()[0]!.geometry, original.geometry);
  a.renderer.dispose();
  assert.equal(releaseOther.mock.calls.length, 0);
  b.renderer.dispose();
  assert.equal(releaseOther.mock.calls.length, 1);
});

// Проверяет: ошибка размера → WebGL не создаётся, сбой настройки буфера → созданный рендерер освобождён.
test('invalid initialization avoids leaking a renderer', () => {
  const { backend, canvas } = createRendererFixture();
  createWebGLRenderer.mockClear();
  assert.throws(() => render.create({ canvas, width: 0 }), RangeError);
  assert.throws(() => render.create({ canvas, height: 1.5 }), RangeError);
  assert.equal(createWebGLRenderer.mock.calls.length, 0);

  createWebGLRenderer.mockReturnValueOnce(backend);
  backend.setSize.mockImplementationOnce(() => {
    throw new Error('Cannot resize');
  });
  assert.throws(() => render.create({ canvas }), /Cannot resize/);
  assert.equal(backend.dispose.mock.calls.length, 1);
});

// Проверяет: направление и up экстремальной длины → обе камеры смотрят вдоль +X, верх кадра остаётся вдоль +Y.
test('camera orientation is independent of the magnitudes of direction and up', () => {
  const { renderer, camera } = setup();

  for (const factory of [render.camera.Perspective, render.camera.Orthographic]) {
    for (const magnitude of [Number.MIN_VALUE, 1e-200, 1, 1e200, Number.MAX_VALUE]) {
      const view = factory.create({
        position: { x: 0, y: 7, z: 8 },
        target: { x: magnitude, y: 7, z: 8 },
        up: { x: 0, y: magnitude, z: 0 },
      });

      renderer.render({ camera: view, objects: [] });
      const current = camera();
      const direction = current.getWorldDirection(new Vector3());
      const up = new Vector3(0, 1, 0).applyQuaternion(current.quaternion);
      assert.deepEqual(current.position.toArray(), [0, 7, 8]);
      close(direction.x, 1);
      close(direction.y, 0);
      close(direction.z, 0);
      close(up.y, 1);
    }
  }

  renderer.dispose();
});

// Проверяет: неверная проекция → предыдущая камера, меши и ресурсы сохраняются, следующий кадр работает.
test('renderer rejects a collapsed or overflowing projection before changing the frame', () => {
  const { renderer, camera, meshes, backend } = setup();
  const options = { position: perspective.position, target };
  const views = [
    render.camera.Perspective.create({ ...options, fov: Number.MIN_VALUE }),
    render.camera.Perspective.create({ ...options, near: 1e-100 }),
    render.camera.Orthographic.create({ ...options, viewHeight: Number.MIN_VALUE }),
    render.camera.Orthographic.create({ ...options, viewHeight: 1e100 }),
    render.camera.Orthographic.create({ ...options, far: 1e100 }),
  ];

  renderer.render({ camera: perspective, objects: [cube] });
  const first = meshes()[0]!;
  const release = vi.spyOn(first.geometry, 'dispose');
  const previous = camera();
  const matrix = previous.projectionMatrix.clone();

  for (const view of views) {
    assert.throws(() => renderer.render({ camera: view, objects: [] }), RangeError);
    assert.deepEqual(previous.projectionMatrix, matrix);
    assert.strictEqual(meshes()[0], first);
  }

  assert.equal(backend.render.mock.calls.length, 1);
  assert.equal(release.mock.calls.length, 0);
  renderer.render({ camera: perspective, objects: [cube] });
  assert.strictEqual(meshes()[0], first);
  renderer.dispose();
});

// Проверяет: сужение буфера → новая матрица не помещается в Float32, возврат к исходным пропорциям восстанавливает кадр.
test('projection validation uses the resized viewport aspect', () => {
  const { renderer, backend, camera } = setup({ width: 100, height: 100 });
  const options = { position: perspective.position, target };

  for (const view of [
    render.camera.Perspective.create({ ...options, fov: 1e-37 }),
    render.camera.Orthographic.create({ ...options, viewHeight: 1e-37 }),
  ]) {
    const frame = { camera: view, objects: [cube] };
    renderer.render(frame);
    const previous = camera().projectionMatrix.clone();

    renderer.resize(1, 1000);
    assert.throws(() => renderer.render(frame), RangeError);
    assert.deepEqual(camera().projectionMatrix, previous);
    renderer.resize(100, 100);
    renderer.render(frame);
    assert.deepEqual(camera().projectionMatrix, previous);
  }

  assert.equal(backend.render.mock.calls.length, 4);
  renderer.dispose();
});

// Проверяет: пределы буфера вершин → отклоняется вся сцена до замены, перемещения или освобождения мешей.
test('renderer validates Float32 vertex extents before updating or removing meshes', () => {
  const { renderer, backend, meshes } = setup();
  const moved = render.objects.Mesh.create({ ...cube, position: { x: 12, y: 0, z: 0 } });

  renderer.render({ camera: perspective, objects: [cube] });
  const previous = meshes()[0]!;
  const release = vi.spyOn(previous.geometry, 'dispose');

  for (const size of [1e-50, 1e39, 2 ** -149]) {
    for (const shape of [
      render.geometry.Box.create({ width: size, height: 1, depth: 1 }),
      render.geometry.Box.create({ width: 1, height: 1, depth: size }),
      render.geometry.Plane.create({ width: 1, height: size }),
      render.geometry.Sphere.create({ radius: size }),
    ]) {
      const invalid = render.objects.Mesh.create({ ...cube, id: 2, geometry: shape });
      const objects = JSON.parse(JSON.stringify([moved, invalid]));
      assert.throws(() => renderer.render({ camera: perspective, objects }), RangeError);
      assert.strictEqual(meshes()[0], previous);
      assert.equal(previous.position.x, 0);
    }
  }

  assert.equal(backend.render.mock.calls.length, 1);
  assert.equal(release.mock.calls.length, 0);
  renderer.render({ camera: perspective, objects: [moved] });
  assert.equal(previous.position.x, 12);
  renderer.dispose();
});

// Проверяет: размеры ящика на границах Float32 → в буфер попадают половины размеров по каждой оси.
test('renderer checks vertex offsets instead of full box dimensions', () => {
  const { renderer, meshes } = setup();
  const geometry = render.geometry.Box.create({ width: 4e38, height: 1, depth: 2 ** -125 });
  const box = render.objects.Mesh.create({ ...cube, geometry });

  renderer.render({ camera: perspective, objects: [box] });
  const vertices = meshes()[0]!.geometry.getAttribute('position');
  assert.equal(Math.abs(vertices.getX(0)), Math.fround(2e38));
  assert.equal(Math.abs(vertices.getZ(0)), 2 ** -126);

  const thinner = render.geometry.Box.create({ ...geometry, depth: 2 ** -126 });
  const invalid = render.objects.Mesh.create({ ...box, geometry: thinner });
  assert.throws(() => renderer.render({ camera: perspective, objects: [invalid] }), RangeError);
  renderer.dispose();
});
