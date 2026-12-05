import { relative, sep } from 'node:path';

interface Options {
  repositoryRoot: string;
  versions: Readonly<Record<string, string>>;
}

interface MarkdownNode {
  type: string;
  depth?: number;
  value?: string;
  children?: MarkdownNode[];
  data?: { hProperties: { className: string[] } };
}

export default function applicationVersion({ repositoryRoot, versions }: Options) {
  return (tree: MarkdownNode, file: { path: string }) => {
    const path = relative(repositoryRoot, file.path).split(sep).join('/');
    const application = /^docs\/apps\/([^/]+)\//.exec(path)?.[1] ??
      /^apps\/([^/]+)\/AGENTS\.md$/.exec(path)?.[1];

    if (!application || !Object.hasOwn(versions, application) || !tree.children) return;

    const version: MarkdownNode = {
      type: 'paragraph',
      data: { hProperties: { className: ['blind-app-version'] } },
      children: [{ type: 'text', value: `${application} · v${versions[application]}` }],
    };

    const titleIndex = tree.children.findIndex((node) => node.type === 'heading' && node.depth === 1);
    tree.children.splice(titleIndex + 1, 0, version);
  };
}
