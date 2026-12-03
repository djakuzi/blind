import { execFileSync } from 'node:child_process';
import { relative, sep } from 'node:path';

interface Options {
  repositoryRoot: string;
  repositoryUrl: string;
  sourceRef: string;
}

interface Node {
  type: string;
  value?: string;
  url?: string;
  children?: Node[];
  data?: { hProperties: Record<string, string | string[]> };
}

const dates = new Map<string, string>();
const text = (value: string): Node => ({ type: 'text', value });

export default function documentInformation({ repositoryRoot, repositoryUrl, sourceRef }: Options) {
  let revision = sourceRef;
  try {
    revision = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: repositoryRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
    }).trim() || sourceRef;
  } catch {
    // Source archives have no commit; use the configured branch.
  }

  return (tree: Node, file: { path: string }) => {
    const path = relative(repositoryRoot, file.path).split(sep).join('/');
    if (!tree.children || path.startsWith('../')) return;
    if (!dates.has(path)) {
      let date = '';
      try {
        date = execFileSync('git', ['log', '-1', '--format=%cs', '--', path], {
          cwd: repositoryRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();
      } catch {
        // A source archive without Git history has no reliable update date.
      }
      dates.set(path, date);
    }

    const encoded = path.split('/').map(encodeURIComponent).join('/');
    const source = `${repositoryUrl}/blob/${revision}/${encoded}`;
    const raw = `https://raw.githubusercontent.com/djakuzi/blind/${revision}/${encoded}`;
    const date = dates.get(path);
    tree.children.push({
      type: 'paragraph',
      data: { hProperties: { className: ['blind-document-info'] } },
      children: [
        text(`Ветка: ${sourceRef}${date ? ` · Обновлено: ${date}` : ''} · `),
        { type: 'link', url: source, children: [text('Исходник на GitHub')] },
        text(' · '),
        { type: 'link', url: raw, data: { hProperties: { className: ['blind-copy-markdown'] } }, children: [text('Копировать Markdown')] },
      ],
    });
  };
}
