import { relative, resolve, sep } from 'node:path';
import { repositoryRoot, repositoryUrl, siteUrl } from './src/config/repository';
import { branchBaseUrls, sourceRef } from './src/config/branches';
import { getDocumentSlug, rootDocumentMetadata, rootDocuments } from './src/config/documents';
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
      const slug = getDocumentSlug(path);
      if (slug && !result.frontMatter.slug) result.frontMatter.slug = slug;
      Object.assign(result.frontMatter, rootDocumentMetadata[path]);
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
          customCss: './src/styles/index.css',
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
