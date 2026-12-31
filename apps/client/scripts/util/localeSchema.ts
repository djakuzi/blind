import { readFileSync } from 'node:fs';
import languages from '../../public/lang/languages.json' with { type: 'json' };
import { moduleTemplate } from '../../src/core/lib/text/modules/template.modules.ts';

// Keep only the keys and template parameters. The translations still load through ApiLanguage.
export function getLocaleSchema() {
  const language = languages.find((entry) => entry.isDefault);

  if (!language) throw new Error('Missing default language');

  const file = new URL(`../../public/lang/${language.key}.json`, import.meta.url);
  const locale = JSON.parse(readFileSync(file, 'utf8'));

  return JSON.stringify(locale, (_, value) => (typeof value === 'string' ? moduleTemplate.getTemplateParameters(value) : value));
}
