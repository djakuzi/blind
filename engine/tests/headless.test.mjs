import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkThreeMath } from '../src/math/adapters/three.ts';

test('Three.js math works in Node without browser globals', () => {
  assert.equal(typeof globalThis.window, 'undefined');
  assert.equal(typeof globalThis.document, 'undefined');
  assert.equal(checkThreeMath(), true);
});
