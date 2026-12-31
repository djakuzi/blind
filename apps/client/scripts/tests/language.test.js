import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { build } from 'vite';

// Use the Web build's actual locale schema, replacing only HTTP and device storage.
async function loadLanguageModules() {
  const entry = 'language-tests.js';
  const [result] = await build({
    logLevel: 'silent',
    build: { write: false, lib: { entry, formats: ['es'] } },
    plugins: [
      {
        name: 'language-test-fixtures',
        enforce: 'pre',
        resolveId(id) {
          if (id.endsWith('/' + entry)) return '\0' + entry;
        },
        load(id) {
          if (id.endsWith('/src/core/platform/index.ts')) return 'export const ToolStorage = {}, ToolFilesystem = {};';
          if (id.endsWith('/src/app/shared/api/index.ts')) return 'export const apiClient = {};';
          if (id === '\0' + entry)
            return [
              "export { ToolStorage, ToolFilesystem } from '@/core/platform';",
              "export { apiClient } from '@/app/shared/api';",
              "export { createSetLanguage } from '@/app/stores/language/actions/createSetLanguage';",
              "export { createInitializeLanguage } from '@/app/stores/language/actions/createInitializeLanguage';",
              "export { isLocale } from '@/app/shared/locale/locale.validation';",
              "export { LibText } from '@/core/lib/text';",
            ].join('\n');
        },
      },
    ],
  });

  return import('data:text/javascript;base64,' + Buffer.from(result.output[0].code).toString('base64'));
}

const { ToolStorage, ToolFilesystem, apiClient, createSetLanguage, createInitializeLanguage, isLocale, LibText } =
  await loadLanguageModules();
const read = (name) => JSON.parse(readFileSync(new URL(`../../public/lang/${name}.json`, import.meta.url), 'utf8'));

function setup(cache, dictionaries = {}) {
  const state = { preferredLanguageCode: 'ru', isInitialized: false };
  const requests = [];
  const saved = [];
  apiClient.get = async (path) => {
    requests.push(path);
    const key = path.split('/').pop().split('.')[0];
    return dictionaries[key] ?? read(key);
  };
  ToolStorage.setJson = ToolStorage.setItem = async () => {};
  ToolFilesystem.getJson = async () => {
    if (cache instanceof Error) throw cache;
    return { value: cache };
  };
  ToolFilesystem.setJson = async (_, data) => saved.push(data);
  return { state, requests, saved };
}

test('cache reuse requires a current version and a valid dictionary', async () => {
  const locale = read('ru');
  const { version } = read('languages').find(({ key }) => key === 'ru');
  const hit = setup({ version, locale });
  await createInitializeLanguage().call(hit.state);
  assert.equal(hit.state.locale, locale);
  assert.deepEqual(hit.requests, ['/lang/languages.json']);

  for (const cache of [{ version: 'old', locale }, { version, locale: { common: {} } }, new SyntaxError()]) {
    const { state, requests, saved } = setup(cache);
    await createInitializeLanguage().call(state);
    assert.deepEqual(requests, ['/lang/languages.json', '/lang/ru.json']);
    assert.deepEqual(saved, [{ version, locale }]);
    assert.deepEqual(state.locale, locale);
  }
});

test('switching languages updates the active dictionary and caches each version', async () => {
  const { state, saved } = setup(null);
  const select = createSetLanguage();

  for (const key of ['ru', 'en', 'ru']) {
    await select.call(state, key);
    assert.equal(state.currentLanguage.key, key);
    assert.equal(state.preferredLanguageCode, key);
    assert.deepEqual(state.locale, read(key));
    assert.deepEqual(saved.at(-1), { version: state.currentLanguage.version, locale: state.locale });
  }
});

test('invalid dictionaries fall back on startup and never replace the active language', async () => {
  const invalid = read('ru');
  delete invalid.views.menu.index.ui.header.controls;
  const { state, saved } = setup(null, { ru: invalid });
  await createInitializeLanguage().call(state);
  assert.equal(state.currentLanguage.key, 'en');
  const previous = state.locale;
  await assert.rejects(createSetLanguage().call(state, 'ru'), /Invalid locale/);
  assert.equal(state.currentLanguage.key, 'en');
  assert.equal(state.locale, previous);
  assert.deepEqual(saved, []);

  const broken = setup(null, { ru: invalid, en: {} });
  await assert.rejects(createInitializeLanguage().call(broken.state), /Invalid locale/);
  assert.equal(broken.state.isInitialized, false);
});

test('locale checks and formatting handle plural forms and named placeholders', () => {
  for (const key of ['ru', 'en']) assert.ok(isLocale(read(key)));
  const ru = read('ru');
  const forms = ru.game.format.playerCount;
  assert.deepEqual(
    [1, 2, 5].map((count) => LibText.formatPluralCount(count, 'ru', forms)),
    ['1 игрок', '2 игрока', '5 игроков'],
  );
  assert.equal(LibText.formatTemplate('{total}: {current}/{total}', { current: 1, total: 2 }), '2: 1/2');
  assert.throws(() => LibText.formatTemplate('{missing}', {}), /Missing template value/);
  delete forms.other;
  assert.equal(isLocale(ru), false);
  const en = read('en');
  en.game.format.playerCount.invalid = '{count} players';
  assert.equal(isLocale(en), false);
  delete en.game.format.playerCount.invalid;
  en.views.menu.index.ui.matchSetup.itemAccessibilityLabel = '{current}';
  assert.equal(isLocale(en), false);
});
