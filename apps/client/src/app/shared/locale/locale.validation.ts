import type { Locale } from '@/app/shared/types/locale';
import { LibText } from '@/core/lib/text';

interface iLocaleSchema {
  [key: string]: string | iLocaleSchema;
}

declare const __LOCALE_SCHEMA__: iLocaleSchema;

function matchesText(value: unknown, parameters: string) {
  if (typeof value !== 'string' || !value.trim()) return false;

  return LibText.getTemplateParameters(value) === parameters;
}

function matchesSchema(value: unknown, schema: iLocaleSchema): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;

  const fields = value as Record<string, unknown>;

  // Plural categories depend on the language. Only the fallback form is always required.
  if (schema.other === '{count}') {
    return (
      Object.hasOwn(fields, 'other') &&
      Object.entries(fields).every(([key, text]) => LibText.isPluralCategory(key) && matchesText(text, '{count}'))
    );
  }

  if (Object.keys(fields).length !== Object.keys(schema).length) return false;

  return Object.entries(schema).every(([key, expected]) => {
    const field = fields[key];

    return typeof expected === 'string' ? matchesText(field, expected) : matchesSchema(field, expected);
  });
}

export function isLocale(value: unknown): value is Locale {
  return matchesSchema(value, __LOCALE_SCHEMA__);
}
