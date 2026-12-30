import { loop } from '@blind/engine';
import { assert, test } from 'vitest';
import { close } from '../helpers/close';

// Проверяет: превышен лимит тиков → update(0) дорабатывает накопленное время.
test('bounded catch-up with fixed delta', () => {
  const calls: number[] = [];
  const runtime = loop.createLoop({
    tickRate: 10,
    maxTicksPerUpdate: 2,
    onTick: (dt, tick) => {
      close(dt, 0.1);
      calls.push(tick);
    },
  });
  runtime.start();
  runtime.update(0.35);
  assert.deepEqual(calls, [1, 2]);
  close(runtime.getPendingTime(), 0.15);
  runtime.update(0);
  assert.deepEqual(calls, [1, 2, 3]);
  close(runtime.getPendingTime(), 0.05);
  close(runtime.getElapsedTime(), 0.3);
});

// Проверяет: пауза и ручной шаг → остаток сохраняется до остановки.
test('pause, step, resume and stop', () => {
  const runtime = loop.createLoop({ tickRate: 2, onTick: () => {} });
  runtime.start();
  runtime.update(0.25);
  assert.throws(() => runtime.step());
  runtime.pause();
  runtime.update(10);
  runtime.step();
  close(runtime.getPendingTime(), 0.25);
  runtime.resume();
  runtime.update(0.5);
  runtime.stop();
  assert.equal(runtime.getTick(), 2);
  assert.equal(runtime.getPendingTime(), 0);
  runtime.dispose();
  runtime.dispose();
  assert.throws(() => runtime.start());
});

// Проверяет: ошибка второго тика → завершён только первый, остаток сброшен.
test('tick failure stops the loop', () => {
  const runtime = loop.createLoop({
    onTick: (_, tick) => {
      if (tick === 2) throw new Error('tick failed');
    },
  });
  runtime.start();
  assert.throws(() => runtime.update(0.1), /tick failed/);
  assert.equal(runtime.getState(), 'stopped');
  assert.equal(runtime.getTick(), 1);
  assert.equal(runtime.getPendingTime(), 0);
});

// Проверяет: некорректная частота, лимит или время → запуск расчёта отклоняется.
test('invalid loop options and elapsed time', () => {
  const onTick = () => undefined;
  for (const tickRate of [NaN, Infinity, 0, -1]) assert.throws(() => loop.createLoop({ tickRate, onTick }), RangeError);
  assert.throws(() => loop.createLoop({ maxTicksPerUpdate: 1.5, onTick }), RangeError);
  const runtime = loop.createLoop({ onTick });
  assert.throws(() => runtime.update(-1), RangeError);
});

// Проверяет: некратные частоты кадров → каждая полная секунда содержит 60 тиков.
test('fractional frame schedules keep tick boundaries', () => {
  for (const fps of [49, 59, 61, 67, 71, 75, 90, 144, 165, 239]) {
    const runtime = loop.createLoop({ onTick: () => {} });
    runtime.start();
    for (let second = 1; second <= 60; second++) {
      for (let frame = 0; frame < fps; frame++) runtime.update(1 / fps);
      assert.equal(runtime.getTick(), 60 * second, String(fps));
    }
  }
});

// Проверяет: неполный шаг → оставшееся время не округляется до тика заранее.
test('irregular updates retain a real deficit', () => {
  const runtime = loop.createLoop({ onTick: () => {} });
  runtime.start();
  runtime.update(0.01);
  runtime.update(1 / 60 - 0.01 - 1e-10);
  assert.equal(runtime.getTick(), 0);
  runtime.update(1e-10);
  assert.equal(runtime.getTick(), 1);
});
