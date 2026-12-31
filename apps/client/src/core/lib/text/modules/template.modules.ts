const PARAMETER = /\{([a-zA-Z]\w*)\}/g;

function getTemplateParameters(template: string): string {
  return (template.match(PARAMETER) ?? []).sort().join('');
}

function formatTemplate(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(PARAMETER, (_, key: string) => {
    if (!Object.hasOwn(values, key)) throw new Error(`Missing template value: ${key}`);

    return String(values[key]);
  });
}

export const moduleTemplate = {
  getTemplateParameters,
  formatTemplate,
};
