export const rootDocumentMetadata: Record<string, Record<string, string>> = {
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

export const rootDocuments = Object.keys(rootDocumentMetadata);

const movedDocumentSlugs: Record<string, string> = {
  'docs/engine/architecture/sections/engine-flow.md': '/engine/sections/engine-flow',
  'docs/engine/systems/sections/math.md': '/engine/architecture/sections/math',
  'docs/game/architecture/sections/game-flow.md': '/game/sections/game-flow',
  'docs/game/gameplay/index.md': '/game/sections/gameplay',
  'docs/apps/client/generators/sections/generate-docs-versions.md': '/client/generators/sections/generate-node-docs',
};

// Keep public URLs independent of the technical grouping directories.
export function getDocumentSlug(path: string): string | undefined {
  if (!path.startsWith('docs/') || !path.endsWith('.md')) return undefined;
  if (movedDocumentSlugs[path]) return movedDocumentSlugs[path];
  return `/${path.slice('docs/'.length).replace(/^(?:apps|project)\//, '').replace(/(?:\/index)?\.md$/, '')}`;
}

export function getDocumentRoute(id: string): string {
  const path = `${id}.md`;
  const slug = rootDocumentMetadata[path]?.slug ?? getDocumentSlug(path);
  if (!slug) throw new Error(`No public route for ${id}`);
  return slug + '/';
}
