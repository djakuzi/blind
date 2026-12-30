import { assert, test } from 'vitest';
import { physics } from '@blind/engine';
import { close } from '../helpers/close';
import { v } from './fixtures/geometry';
import { setup } from './fixtures/world';

// Проверяет: Нулевой шаг и отсутствие скорости → движение только при необходимых данных.
test('standalone Motion respects missing components, acceleration and zero duration', () => {
  const { world, add, simulation } = setup();
  world.removeSystem(simulation.system);
  assert.equal(physics.motion.system, physics.motion.freeMotionSystem);
  world.addSystem(physics.motion.freeMotionSystem);
  const a = add({ velocity: v(1), acceleration: v(2) });
  const b = add({ type: 'kinematic', acceleration: v(4) });
  world.runSystems(0);
  close(a.position.x, 0);
  world.runSystems(1);
  close(a.position.x, 2);
  close(a.velocity!.x, 3);
  close(b.position.x, 0);
});
