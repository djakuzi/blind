interface MarkdownNode {
  type: string;
  lang?: string | null;
  meta?: string | null;
  children?: MarkdownNode[];
}

const languageLabels: Record<string, string> = {
  ts: 'TypeScript', typescript: 'TypeScript', js: 'JavaScript', javascript: 'JavaScript',
  vue: 'Vue', css: 'CSS', scss: 'SCSS', sh: 'Shell', bash: 'Bash',
  json: 'JSON', yaml: 'YAML', yml: 'YAML', html: 'HTML', md: 'Markdown', text: 'Text',
};

export default function codeBlockTitles() {
  return (tree: MarkdownNode) => {
    const visit = (node: MarkdownNode): void => {
      if (node.type === 'code' && node.lang !== 'mermaid' && !/\btitle\s*=/.test(node.meta ?? '')) {
        const lang = node.lang ?? 'text';
        const label = languageLabels[lang] ?? lang.replace(/[^\w+-]/g, '').toUpperCase();
        if (label) node.meta = [node.meta, `title="${label}"`].filter(Boolean).join(' ');
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}
