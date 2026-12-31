import { assert, test } from 'vitest';
import { loop } from '@blind/engine';
import { close } from '../helpers/close';
import { v, sphere, box, wall } from './fixtures/geometry';
import { setup } from './fixtures/world';

// Проверяет: Одна секунда при разных FPS → одинаковое движение за 60 тиков.
test('free integration matches Motion, no second move, frame rate independent', () => {
  for (const frames of [30, 60, 120]) {
    const { add, tick } = setup();
    const a = add({ velocity: v(2, 1, -1), acceleration: v(2, -2, 4) });
    const runtime = loop.createLoop({
      onTick: (dt) => {
        tick(dt);
      },
    });
    runtime.start();
    for (let i = 0; i < frames; i++) runtime.update(1 / frames);
    assert.equal(runtime.getTick(), 60);
    close(a.position.x, 3);
    close(a.position.y, 0);
    close(a.position.z, 1);
    assert.deepEqual(a.acceleration, v(2, -2, 4));
  }
});

// Проверяет: Пролёт через датчики → события упорядочены, запрещённая пара пропущена.
test('transient sensor hit, ignored pairs, event order', () => {
  const { add, tick } = setup();
  const a = add({ shape: sphere(), velocity: v(100) });
  add({ shape: sphere(), position: v(70), mode: 'sensor' });
  add({ shape: sphere(), position: v(30), mode: 'sensor' });
  add({ shape: sphere(), position: v(12), filter: { category: 1, mask: 0 } });
  const events = tick();
  assert.deepEqual(
    events.map((e) => [e.type, e.entityB]),
    [
      ['hit', 3],
      ['hit', 2],
    ],
  );
  close(events[0]!.time, 0.28);
  close(a.position.x, 100);
});

// Проверяет: Восстановление и удаление → контакт продолжается и завершается только в своём мире.
test('contact lifecycle, snapshot, removal and world isolation', () => {
  const { world, simulation, add, tick } = setup();
  const a = add({ shape: sphere(), mode: 'sensor' });
  add({ shape: box() });
  assert.equal(tick()[0]?.type, 'enter');
  const snapshot = JSON.parse(JSON.stringify(simulation.getContacts()));
  assert.deepEqual(tick(0), []);
  assert.equal(tick()[0]?.type, 'stay');
  simulation.reset();
  simulation.restoreContacts(snapshot);
  assert.equal(tick()[0]?.type, 'stay');
  world.destroyEntity(a.id);
  assert.equal(tick()[0]?.type, 'exit');
  assert.deepEqual(tick(), []);
  const other = setup();
  other.world.addSystem(simulation.system);
  assert.throws(() => other.tick(), /another world/);
});

// Проверяет: восстановление на тонкой стене → точка скользит вдоль стены и не проходит сквозь неё под ускорением.
test('a restored point contact keeps its impact normal while sliding', () => {
  const { simulation, add, tick } = setup();
  const point = add({ shape: sphere(v(), 0), position: v(0, 5), velocity: v(0, -10), acceleration: v() });
  add({ shape: box(v(-5, 0, -5), v(5, 0, 5)) });
  tick();
  const snapshot = simulation.getContacts();
  close(snapshot[0]!.normal.y, -1);

  simulation.reset();
  simulation.restoreContacts(snapshot);
  point.velocity!.x = 1;
  point.acceleration!.y = -10;
  const [event] = tick();
  assert.equal(event?.type, 'stay');
  close(event!.normal.y, -1);
  close(point.position.x, 1);
  close(point.position.y, 0);
  close(point.velocity!.y, 0);
});

// Проверяет: смена стороны объёмного тела → геометрия определяет новую нормаль независимо от истории.
test('a contact on the opposite face of a solid box uses its actual normal', () => {
  const { simulation, add, tick } = setup();
  const mover = add({ shape: sphere(), position: v(2), velocity: v() });
  add({ shape: box() });
  tick();
  close(simulation.getContacts()[0]!.normal.x, -1);

  mover.position.x = -2;
  mover.velocity!.x = 5;
  const [event] = tick();
  close(event!.normal.x, 1);
  close(mover.position.x, -2);
  close(mover.velocity!.x, 0);
});

// Проверяет: Переполнение координат → ни одна позиция не изменилась.
test('failed steps leave positions intact', () => {
  const { add, tick } = setup();
  const a = add({ velocity: v(1) });
  add({ velocity: v(Number.MAX_VALUE) });
  assert.throws(() => tick(2), RangeError);
  close(a.position.x, 0);
});

// Проверяет: Очистка мира и сброс → история и события очищены.
test('clearing a world removes pairs, reset clears contact history immediately', () => {
  const { world, simulation, add, tick } = setup();
  add({ shape: sphere(), mode: 'sensor' });
  add({ shape: box() });
  tick();
  world.clearEntities();
  assert.equal(tick()[0]?.type, 'exit');
  assert.deepEqual(simulation.getContacts(), []);
  simulation.reset();
  assert.deepEqual(simulation.getEvents(), []);
});

// Проверяет: Повторный шаг из снимка → совпадают состояние и события.
test('replaying the same trajectory, contact history and input gives identical results', () => {
  const { simulation, add, tick } = setup();
  const a = add({ shape: box(), velocity: v(8, 0, 1) });
  add({ shape: wall() });
  tick();
  const snapshot = structuredClone({ position: a.position, velocity: a.velocity, pairs: simulation.getContacts() });
  const replay = () => {
    a.velocity!.x = 5;
    const events = tick();
    return structuredClone({ a, events });
  };
  const expected = replay();
  Object.assign(a.position, snapshot.position);
  Object.assign(a.velocity!, snapshot.velocity);
  simulation.restoreContacts(snapshot.pairs);
  assert.deepEqual(replay(), expected);
});

// Проверяет: много независимых моментов столкновения → каждая пара проходит свой участок тика.
test('independent impacts do not exhaust the convergence budget', () => {
  const { add, tick } = setup();
  const movers = Array.from({ length: 80 }, (_, i) => {
    const a = add({ position: v(0, 0, i * 5), shape: sphere(), velocity: v(600) });
    add({ position: v(3 + i / 10, 0, i * 5), shape: sphere() });
    return a;
  });
  assert.lengthOf(tick(1 / 60), 80);
  movers.forEach((a, i) => close(a.position.x, 1 + i / 10));
});

// Проверяет: повреждённая история → старая пара и события сохранены, чужие ID отклонены.
test('restoring contacts validates the snapshot before replacing history', () => {
  const { add, tick, simulation } = setup();
  add({ shape: sphere(), mode: 'sensor' });
  add({ shape: box() });
  tick();
  const snapshot = simulation.getContacts();
  const pair = snapshot[0]!;
  for (const invalid of [[pair, pair], [{ ...pair, entityB: pair.entityA }], [{ ...pair, normal: v(NaN) }], [{ ...pair, entityB: 99 }]]) {
    assert.throws(() => simulation.restoreContacts(invalid), RangeError);
    assert.deepEqual(simulation.getContacts(), snapshot);
    assert.equal(simulation.getEvents()[0]?.type, 'enter');
  }
  assert.equal(tick()[0]?.type, 'stay');
  const other = setup();
  other.simulation.restoreContacts(snapshot);
  assert.throws(() => other.tick(), /Missing entity/);
});

// Проверяет: коробка шире зазора между стенами → остановка расчёта без частичной записи.
test('an impossible gap stops the solver and preserves the original state', () => {
  const { add, tick } = setup();
  const moving = add({ shape: box(), velocity: v(2) });
  add({ shape: box(), position: v(-1.5) });
  add({ shape: box(), position: v(1.5) });
  assert.throws(() => tick(), /did not converge/);
  assert.deepEqual(moving.position, v());
  assert.deepEqual(moving.velocity, v(2));
});
