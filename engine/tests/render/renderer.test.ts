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
