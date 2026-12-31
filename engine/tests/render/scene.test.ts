import { render } from '@blind/engine/render';
import type { iScene } from '@blind/engine/render';
import { assert, test } from 'vitest';

const geometry = render.geometry.Box.create({ width: 2, height: 2, depth: 2 });
const material = render.materials.Basic.create({ color: '#ff0000' });
const first = render.objects.Mesh.create({ id: 2, geometry, material });
const second = render.objects.Mesh.create({ id: 1, geometry, material });
const moved = render.objects.Mesh.create({ ...first, position: { x: 4, y: 0, z: 0 } });

// Проверяет: повторный ID → добавление сохраняет исходный объект, обновление заменяет его на том же месте.
test('scene distinguishes adding and updating objects by id', () => {
  const scene: iScene = render.scene.create();

  assert.deepEqual(scene.getObjects(), []);
  assert.isFalse(scene.update(first));
  assert.isTrue(scene.add(first));
  assert.isTrue(scene.add(second));
  assert.isFalse(scene.add(moved));
  assert.strictEqual(scene.get(first.id), first);

  const snapshot = scene.getObjects();
  assert.isTrue(Object.isFrozen(snapshot));
  assert.isTrue(scene.update(moved));
  assert.strictEqual(scene.get(first.id), moved);
  assert.deepEqual(scene.getObjects(), [moved, second]);
  assert.deepEqual(snapshot, [first, second]);
});

// Проверяет: удаление, повторное добавление и очистка → порядок и снимки независимы от другой сцены.
test('reinserted objects go last and clearing a scene preserves snapshots and other scenes', () => {
  const scene = render.scene.create();
  const other = render.scene.create();
  scene.add(first);
  scene.add(second);
  other.add(moved);

  assert.deepEqual(scene.getObjects(), [first, second]);
  assert.isTrue(scene.remove(first.id));
  assert.deepEqual(scene.getObjects(), [second]);
  assert.isFalse(scene.remove(first.id));
  assert.isFalse(scene.has(first.id));
  assert.isUndefined(scene.get(first.id));
  assert.isTrue(scene.add(first));
  assert.isTrue(scene.has(first.id));

  const snapshot = scene.getObjects();
  scene.clear();

  assert.deepEqual(snapshot, [second, first]);
  assert.deepEqual(scene.getObjects(), []);
  assert.isFalse(scene.has(first.id));
  assert.deepEqual(other.getObjects(), [moved]);
});

// Проверяет: загрузка JSON и ошибки проверки → сцена хранит независимое описание и сохраняет его при ошибке.
test('scene validates external descriptions before changing its state', () => {
  const scene = render.scene.create();
  const source = JSON.parse(JSON.stringify(first));
  scene.add(source);

  const stored = scene.get(first.id)!;
  assert.isTrue(Object.isFrozen(stored));
  assert.isTrue(Object.isFrozen(stored.position));
  source.position.x = 9;
  source.geometry.width = -1;
  assert.deepEqual(stored, first);

  assert.throws(() => scene.update({ ...source, geometry, type: 'unknown' }), RangeError);
  assert.throws(() => scene.update(source), RangeError);
  assert.throws(() => scene.add({ ...source, id: second.id }), RangeError);
  assert.strictEqual(scene.get(first.id), stored);
  assert.deepEqual(scene.getObjects(), [first]);
});
