import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { checkImport, collectImports } from '../checkArchitecture.js';

const root = resolve('fixture');
const check = (file, specifier) => checkImport(root, resolve(root, file), specifier);

test('public local packages and same-owner imports are allowed', () => {
  assert.equal(check('apps/client/src/main.ts', '@blind/game'), undefined);
  assert.equal(check('apps/client/src/main.ts', '@blind/engine'), undefined);
  assert.equal(check('game/src/index.ts', '@blind/engine'), undefined);
  assert.equal(check('apps/client/src/main.ts', '@/core/input'), undefined);
  assert.equal(check('engine/src/index.ts', './ecs/world'), undefined);
});

test('cross-owner filesystem imports and private package paths are rejected', () => {
  assert.ok(check('engine/src/index.ts', '@blind/game'));
  assert.ok(check('engine/src/index.ts', '../../game/src/index.ts'));
  assert.ok(check('game/src/index.ts', '../../apps/client/src/main.ts'));
  assert.ok(check('game/src/index.ts', '../../engine/src/index.ts'));
  assert.ok(check('apps/client/src/main.ts', '../../../game/src/index.ts'));
  assert.ok(check('apps/client/src/main.ts', '../../documentation/src/pages/index'));
  assert.ok(check('apps/client/src/main.ts', '@/../../../game/src/index.ts'));
  assert.ok(check('apps/client/src/main.ts', '@blind/game/src/types'));
});

test('imports, exports, type imports and literal dynamic imports are recognized', () => {
  const source = [
    "import type { X } from '@blind/game';",
    "export { y } from './y';",
    "type X = import('./types').X;",
    "const module = import('./lazy');",
    "const other = require('./other');",
    "// import './not-an-import';",
  ].join('\n');
  assert.deepEqual(collectImports('example.ts', source).map((item) => item.specifier), [
    '@blind/game', './y', './types', './lazy', './other',
  ]);
});

test('Vue script and script setup imports are checked with source lines', () => {
  const source = [
    '<template><div /></template>',
    '<script lang="ts">',
    "import './first';",
    '</script>',
    '<script setup lang="ts">',
    "import './second';",
    '</script>',
  ].join('\n');
  assert.deepEqual(collectImports('Example.vue', source), [
    { specifier: './first', line: 3 },
    { specifier: './second', line: 6 },
  ]);
});
