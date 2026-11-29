import { relative, resolve, sep } from 'node:path';
import type { Config } from '@docusaurus/types';
import type { Options, ThemeConfig } from '@docusaurus/preset-classic';
import { themes as prismThemes } from 'prism-react-renderer';
import repositoryLinks from './src/remark/repositoryLinks';
import { generateSidebarItems } from './src/navigation/generateSidebarItems';

const repositoryRoot = resolve(__dirname, '../..');
const repositoryUrl = 'https://github.com/djakuzi/blind';
const sourceRef = process.env.DOCS_SOURCE_REF || 'development';
const rootDocuments = [
  'README.md',
  'CONTRIBUTING.md',
  'CHANGELOG.md',
  'AGENTS.md',
  'apps/client/AGENTS.md',
  'apps/documentation/AGENTS.md',
];

const config: Config = {
  title: 'Blind',
  url: 'https://djakuzi.github.io',
  baseUrl: '/blind/',
  organizationName: 'djakuzi',
  projectName: 'blind',
  onBrokenLinks: 'throw',
  i18n: {
    defaultLocale: 'ru',
    locales: ['ru'],
  },
  markdown: {
    format: 'detect',
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
    async parseFrontMatter(params) {
      const result = await params.defaultParseFrontMatter(params);
      const path = relative(repositoryRoot, resolve(params.filePath)).split(sep).join('/');
      const metadata: Record<string, Record<string, string>> = {
        'README.md': { slug: '/', sidebar_label: 'О проекте' },
        'CONTRIBUTING.md': { slug: '/contributing', sidebar_label: 'Работа над проектом' },
        'CHANGELOG.md': { slug: '/changelog', title: 'История изменений' },
        'AGENTS.md': { slug: '/agents/general', sidebar_label: 'Общие инструкции' },
        'apps/client/AGENTS.md': { slug: '/agents/client', sidebar_label: 'Инструкции клиента' },
        'apps/documentation/AGENTS.md': {
          slug: '/agents/documentation',
          sidebar_label: 'Инструкции документации',
        },
      };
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
          ],
          editUrl: `${repositoryUrl}/edit/${sourceRef}/`,
        },
        blog: false,
        pages: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Options,
    ],
  ],
  themes: [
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
      },
    ],
  ],
  themeConfig: {
    docs: {
      sidebar: { hideable: true },
    },
    navbar: {
      title: 'Blind',
      items: [
        { type: 'doc', docId: 'README', label: 'Документация', position: 'left' },
        { type: 'doc', docId: 'CONTRIBUTING', label: 'Работа над проектом', position: 'left' },
        { type: 'doc', docId: 'CHANGELOG', label: 'История изменений', position: 'left' },
        { href: repositoryUrl, label: 'GitHub', position: 'right' },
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
