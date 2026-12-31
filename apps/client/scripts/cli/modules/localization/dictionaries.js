import { checkLocaleContract } from './contract.js';

const PLURAL_PATHS = new Set(['game.format.playerCount', 'game.format.rounds']);
const ITEM_LABEL = 'views.menu.index.ui.matchSetup.itemAccessibilityLabel';

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function placeholders(value) {
  return (value.match(/\{[a-zA-Z]\w*\}/g) ?? []).sort().join('');
}

function compare(reference, target, path, errors) {
  if (typeof reference === 'string') {
    if (typeof target !== 'string' || !target.trim()) {
      errors.push(`invalid or missing string at ${path}`);
      return;
    }
    const expected = path === ITEM_LABEL ? '{current}{total}' : placeholders(reference);
    if (placeholders(target) !== expected) errors.push(`placeholder mismatch at ${path}`);
    return;
  }
  if (!isRecord(reference) || !isRecord(target)) {
    errors.push(`invalid structure at ${path || 'locale'}`);
    return;
  }

  // Languages may use different plural categories. The Locale type checks their names and requires "other".
  if (PLURAL_PATHS.has(path)) {
    for (const [category, template] of Object.entries(target)) {
      if (typeof template !== 'string' || placeholders(template) !== '{count}') errors.push(`invalid plural form at ${path}.${category}`);
    }
    return;
  }
  const prefix = path ? `${path}.` : '';
  for (const key of Object.keys(reference)) {
    const child = prefix + key;
    if (!Object.hasOwn(target, key)) errors.push(`missing ${child}`);
    else compare(reference[key], target[key], child, errors);
  }
  for (const key of Object.keys(target)) {
    if (!Object.hasOwn(reference, key)) errors.push(`extra ${prefix}${key}`);
  }
}

function checkCatalog(game, catalog, errors) {
  if (!isRecord(game?.modes) || !isRecord(game.playerOptions)) return;

  for (const { key, locked } of catalog.modes) {
    if (!Object.hasOwn(game.modes, key)) errors.push(`missing game.modes.${key}`);
    else if (locked && !game.modes[key]?.locked) errors.push(`missing game.modes.${key}.locked`);
  }
  for (const key of Object.keys(game.modes)) {
    if (!catalog.modes.some((mode) => mode.key === key)) errors.push(`extra game.modes.${key}`);
  }
  for (const key of Object.keys(catalog.data.options)) {
    if (!Object.hasOwn(game.playerOptions, key)) errors.push(`missing game.playerOptions.${key}`);
  }
  for (const key of Object.keys(game.playerOptions)) {
    if (!Object.hasOwn(catalog.data.options, key)) errors.push(`extra game.playerOptions.${key}`);
  }
}

export function checkDictionaries(root, dictionaries, defaultCode, catalog) {
  const errors = checkLocaleContract(root, dictionaries);
  const reference = dictionaries.get(defaultCode);
  const hasCatalog = Array.isArray(catalog?.modes) && catalog.modes.every(isRecord) && isRecord(catalog.data?.options);
  if (!hasCatalog) errors.push('gameModes.json: expected modes and data.options');

  for (const [code, locale] of dictionaries) {
    const issues = [];
    compare(reference, locale, '', issues);
    if (hasCatalog) checkCatalog(locale?.game, catalog, issues);
    for (const issue of issues) errors.push(`${code}: ${issue}`);
  }
  return errors;
}
