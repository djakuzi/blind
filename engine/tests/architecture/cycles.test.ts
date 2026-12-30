import { assert, test } from 'vitest';
import { graph } from './graph';

// Проверяет: обход всех исходных файлов, включая импорты типов → циклы отсутствуют.
test('source graph is acyclic', () => {
  const done = new Set<string>();
  const active = new Set<string>();
  const visit = (file: string): void => {
    if (done.has(file)) return;
    if (active.has(file)) assert.fail([...active, file].join(' -> '));
    active.add(file);
    for (const { to } of graph.get(file) ?? []) if (graph.has(to)) visit(to);
    active.delete(file);
    done.add(file);
  };
  for (const file of graph.keys()) visit(file);
});
