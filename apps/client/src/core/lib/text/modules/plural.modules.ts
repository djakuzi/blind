import { moduleTemplate } from './template.modules';

const PLURAL_CATEGORIES = ['zero', 'one', 'two', 'few', 'many', 'other'] as const;

export type tTextPluralCategory = (typeof PLURAL_CATEGORIES)[number];

export type tTextPluralForms = Partial<Record<tTextPluralCategory, string>> & {
  other: string;
};

function isPluralCategory(value: string): value is tTextPluralCategory {
  return PLURAL_CATEGORIES.some((category) => category === value);
}

function formatPluralCount(count: number, languageCode: string, forms: tTextPluralForms): string {
  const category = new Intl.PluralRules(languageCode).select(count);

  const template = forms[category] ?? forms.other;

  return moduleTemplate.formatTemplate(template, { count });
}

export const modulePlural = {
  isPluralCategory,
  formatPluralCount,
};
