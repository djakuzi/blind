import { relative, resolve, sep } from 'node:path';
import type { Config } from '@docusaurus/types';
import type { Options, ThemeConfig } from '@docusaurus/preset-classic';
import { themes as prismThemes } from 'prism-react-renderer';
import repositoryLinks from './src/remark/repositoryLinks';
import applicationVersion from './src/remark/applicationVersion';
import codeBlockTitles from './src/remark/codeBlockTitles';
import overviewCards from './src/remark/overviewCards';
import documentInformation from './src/remark/documentInformation';
import { applicationVersions } from './src/navigation/applicationVersions';
import { generateSidebarItems } from './src/navigation/generateSidebarItems';

const repositoryRoot = resolve(__dirname, '../..');
const repositoryUrl = 'https://github.com/djakuzi/blind';
const sourceRef = process.env.DOCS_SOURCE_REF || 'development';
const siteUrl = 'https://djakuzi.github.io';
const documentationBaseUrl = '/blind/docs/';
const branchBaseUrls = {
  main: documentationBaseUrl,
  development: `${documentationBaseUrl}development/`,
} as const;

if (sourceRef !== 'main' && sourceRef !== 'development') {
  throw new Error('DOCS_SOURCE_REF must be main or development');
}

const rootDocuments = [
  'README.md',
  'CONTRIBUTING.md',
  'CHANGELOG.md',
  'AGENTS.md',
  'apps/client/AGENTS.md',
  'apps/documentation/AGENTS.md',
  'game/AGENTS.md',
  'engine/AGENTS.md',
];

const config: Config = {
  title: 'Blind',
  headTags: [
    {
      tagName: 'style',
      attributes: {},
      innerHTML: `:root { --blind-client-version: ${JSON.stringify(`v${applicationVersions.client}`).replace(/</g, '\\3c ')}; }`,
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/svg+xml',
        href: `${branchBaseUrls[sourceRef]}img/favicon/blind-light.svg`,
        media: '(prefers-color-scheme: light)',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/svg+xml',
        href: `${branchBaseUrls[sourceRef]}img/favicon/blind-dark.svg`,
        media: '(prefers-color-scheme: dark)',
      },
    },
  ],
  url: siteUrl,
  baseUrl: branchBaseUrls[sourceRef],
  trailingSlash: true,
  organizationName: 'djakuzi',
  projectName: 'blind',
  onBrokenLinks: 'throw',
  customFields: { applicationVersions, sourceRef },
  i18n: {
    defaultLocale: 'ru',
    locales: ['ru'],
  },
  markdown: {
    mermaid: true,
    format: 'detect',
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
    async parseFrontMatter(params) {
      const result = await params.defaultParseFrontMatter(params);
      const path = relative(repositoryRoot, resolve(params.filePath)).split(sep).join('/');
      const metadata: Record<string, Record<string, string>> = {
        'README.md': { slug: '/about', sidebar_label: 'О проекте' },
        'CONTRIBUTING.md': { slug: '/contributing', sidebar_label: 'Работа над проектом' },
        'CHANGELOG.md': { slug: '/changelog', title: 'История изменений' },
        'AGENTS.md': { slug: '/agents/general', sidebar_label: 'Общие инструкции' },
        'apps/client/AGENTS.md': { slug: '/agents/client', sidebar_label: 'Инструкции клиента' },
        'game/AGENTS.md': { slug: '/agents/game', sidebar_label: 'Инструкции Game' },
        'engine/AGENTS.md': { slug: '/agents/engine', sidebar_label: 'Инструкции Engine' },
        'apps/documentation/AGENTS.md': {
          slug: '/agents/documentation',
          sidebar_label: 'Инструкции документации',
        },
      };
      // The docs directory is a source folder, not an extra URL segment.
      if (path.startsWith('docs/') && path.endsWith('.md') && !result.frontMatter.slug) {
        result.frontMatter.slug = `/${path.slice('docs/'.length).replace(/^(?:apps|project)\//, '').replace(/(?:\/index)?\.md$/, '')}`;
      }
      Object.assign(result.frontMatter, metadata[path]);
      return result;
    },
  },
  presets: [
    [
      'classic',
      {
        docs: {
          path: '../..',
          include: ['docs/**/*.md', ...rootDocuments],
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          sidebarItemsGenerator: generateSidebarItems,
          sidebarCollapsible: true,
          sidebarCollapsed: true,
          beforeDefaultRemarkPlugins: [
            [repositoryLinks, { repositoryRoot, repositoryUrl, sourceRef, rootDocuments }],
            [applicationVersion, { repositoryRoot, versions: applicationVersions }],
            codeBlockTitles,
            [overviewCards, { repositoryRoot }],
            [documentInformation, { repositoryRoot, repositoryUrl, sourceRef }],
          ],
          editUrl: `${repositoryUrl}/edit/${sourceRef}/`,
        },
        blog: false,
        pages: {},
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Options,
    ],
  ],
  themes: [
    '@docusaurus/theme-mermaid',
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        indexDocs: true,
        indexBlog: false,
        indexPages: false,
        docsRouteBasePath: '/',
        language: ['en', 'ru'],
        highlightSearchTermsOnTargetPage: true,
        searchBarShortcut: false,
        searchBarShortcutHint: false,
      },
    ],
  ],
  themeConfig: {
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: true,
    },
    docs: {
      sidebar: { hideable: true },
    },
    navbar: {
      logo: {
        alt: 'Blind',
        src: 'img/blind-light.svg',
        srcDark: 'img/blind-dark.svg',
      },
      items: [
        { to: '/', label: 'Документация', position: 'left', exact: true },
        {
          type: 'dropdown',
          label: sourceRef,
          className: 'blind-branch-switch',
          position: 'right',
          items: [
            { label: 'main', className: 'blind-branch-target', href: `${siteUrl}${branchBaseUrls.main}`, target: '_self' },
            {
              label: 'development',
              className: 'blind-branch-target',
              href: `${siteUrl}${branchBaseUrls.development}`,
              target: '_self',
            },
          ],
        },
        { href: repositoryUrl, label: 'GitHub', className: 'blind-github-link', position: 'right' },
      ],
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json'],
    },
  } satisfies ThemeConfig,
};

export default config;
