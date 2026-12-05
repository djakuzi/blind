const documentationBaseUrl = '/blind/docs/';
export const branchBaseUrls = {
  main: documentationBaseUrl,
  development: `${documentationBaseUrl}development/`,
} as const;

const configuredRef = process.env.DOCS_SOURCE_REF || 'development';

if (configuredRef !== 'main' && configuredRef !== 'development') {
  throw new Error('DOCS_SOURCE_REF must be main or development');
}

export const sourceRef = configuredRef;
