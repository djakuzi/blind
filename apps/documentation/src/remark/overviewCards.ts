import { relative, sep } from 'node:path';

interface Node {
  type: string;
  value?: string;
  name?: string;
  url?: string;
  alt?: string;
  ordered?: boolean;
  children?: Node[];
  data?: { hProperties?: { className?: string[] } };
}

export default function overviewCards({ repositoryRoot }: { repositoryRoot: string }) {
  return (tree: Node, file: { path: string }) => {
    const path = relative(repositoryRoot, file.path).split(sep).join('/');
    if (path === 'README.md' && tree.children) {
      // The repository picture uses GitHub's theme preference. On the site,
      // use local images and the actual Docusaurus color mode instead.
      const index = tree.children.findIndex((node) =>
        (node.type === 'html' && node.value?.trim().startsWith('<picture>')) ||
        (node.type === 'mdxJsxFlowElement' && node.name === 'picture'));
      if (index !== -1) {
        tree.children[index] = {
          type: 'paragraph',
          data: { hProperties: { className: ['blind-readme-logo'] } },
          children: [
            { type: 'image', url: './apps/documentation/static/img/blind-light.svg', alt: 'Blind — светлая тема' },
            { type: 'image', url: './apps/documentation/static/img/blind-dark.svg', alt: 'Blind — тёмная тема' },
          ],
        };
      }
    }
    if (!['README.md', 'CONTRIBUTING.md', 'docs/project/workflow/index.md', 'docs/project/agents/index.md', 'docs/engine/index.md', 'docs/game/index.md', 'docs/apps/documentation/index.md'].includes(path)) return;
    for (const node of tree.children ?? []) {
      if (node.type !== 'list' || node.ordered || !node.children?.every((item) =>
        item.children?.[0]?.children?.[0]?.type === 'link')) continue;
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, className: ['blind-overview-cards'] } };
    }
  };
}
