import { assert, test } from 'vitest';
import { edges } from './graph';

const areas: Record<string, Record<string, readonly string[]>> = {
  math: { scalar: [], angle: [], vector2: [], vector3: [] },
  ecs: { storage: [], query: ['storage'], system: ['storage', 'query'], world: ['system', 'query', 'storage'] },
  loop: { time: [], lifecycle: [], tick: ['time'], runtime: ['time', 'tick', 'lifecycle'] },
  render: {
    helpers: [],
    geometry: ['helpers'],
    materials: ['helpers'],
    objects: ['geometry', 'materials', 'helpers'],
    scene: ['objects'],
    camera: ['helpers'],
    renderer: ['geometry', 'materials', 'objects', 'camera'],
  },
  physics: {
    geometry: [],
    components: ['geometry'],
    motion: ['components'],
    collision: ['geometry', 'components'],
    resolution: ['components', 'collision'],
    simulation: ['components', 'motion', 'collision', 'resolution'],
  },
};

// Проверяет: связи областей внутри подсистемы → нет обратных зависимостей и обходов API Physics.
test('internal areas respect direction and ownership', () => {
  const violations = edges.filter(({ from, to, specifier }) => {
    const [source, area] = from.split('/');
    const [target, destination] = to.split('/');
    if (source !== target || !area || !destination) return false;
    if (area === destination) return !specifier.startsWith('.');
    if (area !== 'index.ts' && !areas[source!]?.[area]?.includes(destination)) return true;
    if (source !== 'physics') return !specifier.startsWith('.');
    return specifier !== '#physics/' + destination || to !== 'physics/' + destination + '/' + destination + '.ts';
  });
  assert.deepEqual(violations, []);
});
