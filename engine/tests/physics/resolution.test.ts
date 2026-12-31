import { assert, test } from 'vitest';
import { close } from '../helpers/close';
import { v, sphere, box, wall } from './fixtures/geometry';
import { setup } from './fixtures/world';

// Проверяет: Удар о стену со смещённым коллайдером → учтены режим реакции и преграда перед датчиком.
test('static wall and local offset, slide or stop, no impact behind wall', () => {
  for (const response of ['slide', 'stop'] as const) {
    const { add, tick } = setup();
    const a = add({ shape: sphere(v(1)), velocity: v(30, 0, 3), response });
    const obstacle = add({ shape: wall(), velocity: v(5), type: 'static' });
    add({ shape: sphere(), position: v(15), mode: 'sensor' });
    const events = tick();
    assert.deepEqual(
      events.map((e) => e.type),
      ['enter'],
    );
    close(events[0]!.time, 0.1);
    close(a.position.x, 3);
    close(a.position.z, response === 'slide' ? 3 : 0.3);
    close(a.velocity!.x, 0);
    close(obstacle.position.x, 0);
    assert.equal(tick()[0]?.type, 'stay');
  }
});

// Проверяет: Движение в угол → обе оси заблокированы, ускорение сохранено.
test('corner blocks both axes, acceleration is not permanently removed', () => {
  const { add, tick } = setup();
  add({ shape: wall() });
  add({ shape: box(v(-20, -20, 5), v(20, 20, 6)) });
  const a = add({ shape: box(), velocity: v(8, 0, 8), acceleration: v(2, 0, 2) });
  tick();
  tick();
  close(a.position.x, 4);
  close(a.position.z, 4);
  assert.deepEqual(a.acceleration, v(2, 0, 2));
});

// Проверяет: Встречное движение → тела делят коррекцию и не пересекаются.
test('two moving bodies share correction and cannot cross', () => {
  const { add, tick } = setup();
  const a = add({ shape: sphere(), position: v(-4), velocity: v(10) });
  const b = add({ shape: sphere(), position: v(4), velocity: v(-10) });
  tick();
  close(a.position.x, -1);
  close(b.position.x, 1);
  close(a.velocity!.x, 0);
  close(b.velocity!.x, 0);
});

// Проверяет: Начальное проникновение и возврат → тело останавливается у стены.
test('initial penetration, separating and returning under acceleration', () => {
  const { add, tick } = setup();
  const a = add({ shape: sphere(), position: v(4.5), velocity: v(-4), acceleration: v(16) });
  add({ shape: wall() });
  tick();
  close(a.position.x, 4);
  close(a.velocity!.x, 0);
});

// Проверяет: Толчок ящика → ящик сдвигается до неподвижной стены.
test('a stationary kinematic crate can be pushed until it reaches a static wall', () => {
  const { add, tick } = setup();
  const mover = add({ shape: sphere(), velocity: v(10) });
  const crate = add({ shape: box(), position: v(3), velocity: v() });
  const fixed = add({ shape: wall() });
  tick();
  close(mover.position.x, 2);
  close(crate.position.x, 4);
  close(fixed.position.x, 0);
  close(crate.velocity!.x, 0);
  close(mover.velocity!.x, 0);
});

// Проверяет: Цепочка касающихся тел → скорость распределяется без пересечения.
test('a long chain shares normal velocity without crossing', () => {
  const { add, tick } = setup();
  const bodies = Array.from({ length: 20 }, (_, i) => add({ shape: sphere(), position: v(i * 2), velocity: v(i === 0 ? 10 : 0) }));
  tick();
  for (const [i, body] of bodies.entries()) {
    close(body.position.x, 2 * i + 0.5);
    close(body.velocity!.x, 0.5);
  }
});

// Проверяет: Скользящий удар с ускорением → контакт обрабатывается один раз.
test('a glancing impact with acceleration does not repeat at zero time', () => {
  const { add, tick } = setup();
  add({
    shape: box(),
    velocity: v(6.349078509956598, 4.628144963644445, 7.7169697266072035),
    acceleration: v(-15.6111492193304, 13.649092707782984, 17.84282111329958),
  });
  add({
    shape: sphere(),
    velocity: v(-6.553194550797343, 8.561693509109318, -2.390390355139971),
    position: v(0.09696154366247356, 0.038076534401625395, 3.468036621110514),
  });
  assert.equal(tick().length, 1);
});

// Проверяет: повторное давление точки на стену нулевой толщины → сторона удара сохраняется до выхода.
test('a point stays on its side of a zero-thickness wall in either entity order', () => {
  for (const sign of [-1, 1]) {
    for (const wallFirst of [true, false]) {
      const { add, tick, simulation } = setup();
      const addWall = () => add({ shape: box(v(0, -2, -2), v(0, 2, 2)) });
      if (wallFirst) addWall();
      const point = add({ shape: sphere(v(), 0), position: v(5 * sign), velocity: v(-600 * sign) });
      if (!wallFirst) addWall();

      const expectedNormal = wallFirst ? sign : -sign;
      const [enter] = tick(1 / 60);
      assert.equal(enter?.type, 'enter');
      close(enter!.time, 0.5);
      close(enter!.normal.x, expectedNormal);
      close(point.position.x, 0);
      close(point.velocity!.x, 0);

      point.velocity!.x = -600 * sign;
      const [stay] = tick(1 / 60);
      assert.equal(stay?.type, 'stay');
      close(stay!.normal.x, expectedNormal);
      close(simulation.getContacts()[0]!.normal.x, expectedNormal);
      close(point.position.x, 0);
      close(point.velocity!.x, 0);

      point.velocity!.x = 600 * sign;
      const [exit] = tick(1 / 60);
      assert.equal(exit?.type, 'exit');
      close(exit!.normal.x, expectedNormal);
      close(point.position.x, 10 * sign);
      assert.isEmpty(simulation.getContacts());
    }
  }
});

// Проверяет: скольжение по стыку двух стен → касание не останавливает движение вдоль поверхности.
test('sliding along tiled walls in both directions', () => {
  for (const direction of [-1, 1])
    for (const start of [1.05, 1]) {
      const { add, tick } = setup();
      const mover = add({ shape: box(), position: v(-direction * start), velocity: v(6 * direction) });
      add({ shape: box(v(-10, -2, -2), v(0, 2, -1)) });
      add({ shape: box(v(0, -2, -2), v(10, 2, -1)) });
      tick(1 / 60);
      close(mover.position.x, direction * (0.1 - start));
      close(mover.velocity!.x, direction * 6);
    }
});

// Проверяет: соседние коробки соприкасаются гранью → толчок доходит до конца цепочки.
test('touching box faces still transmit a push', () => {
  const { add, tick } = setup();
  const bodies = Array.from({ length: 100 }, (_, i) => add({ shape: box(), position: v(i * 2), velocity: v(i === 0 ? 10 : 0) }));
  tick();
  close(bodies.at(-1)!.position.x, 198.1);
});
