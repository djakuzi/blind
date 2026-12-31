import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkDictionaries } from '../cli/modules/localization/dictionaries.js';

const root = fileURLToPath(new URL('../..', import.meta.url));
const read = (file) => JSON.parse(readFileSync(new URL(`../../public/${file}.json`, import.meta.url), 'utf8'));

function check(edit) {
  const dictionaries = new Map(['en', 'ru'].map((code) => [code, read(`lang/${code}`)]));
  for (const [code, locale] of dictionaries) edit(locale, code);
  return checkDictionaries(root, dictionaries, 'en', read('game/gameModes'));
}

test('English and Russian can use different plural categories', () => {
  const errors = check(({ game }, code) => {
    if (code === 'en') delete game.format.playerCount.few;
    else game.format.playerCount.few = '{count} игрока';
  });
  assert.deepEqual(errors, []);
});

test('the Locale contract rejects matching mistakes in all dictionaries', () => {
  const errors = check(({ game, views }) => {
    views.menu.index.modals.onlineEntry.unavailable = 'Soon';
    game.modes.health.title = 'COMBAT';
    delete game.format.rounds.other;
  });
  for (const code of ['en', 'ru']) {
    const report = errors.filter((error) => error.startsWith(`${code}.json:`)).join('\n');
    assert.match(report, /unavailable/);
    assert.match(report, /title/);
    assert.match(report, /other/);
  }
});

test('catalog entries and template parameters are required even in the default dictionary', () => {
  const errors = check(({ game, views }) => {
    delete game.modes.survival.locked;
    delete game.playerOptions['2v2'];
    game.format.playerCount.one = '{total}';
    views.menu.index.ui.matchSetup.itemAccessibilityLabel = '{current}';
  });
  assert.ok(errors.includes('en: missing game.modes.survival.locked'));
  assert.ok(errors.includes('en: missing game.playerOptions.2v2'));
  assert.ok(errors.includes('en: invalid plural form at game.format.playerCount.one'));
  assert.ok(errors.includes('en: placeholder mismatch at views.menu.index.ui.matchSetup.itemAccessibilityLabel'));
});
