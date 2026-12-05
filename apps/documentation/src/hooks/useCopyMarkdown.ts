import { useEffect } from 'react';

export function useCopyMarkdown() {
  useEffect(() => {
    const copying = new WeakSet<HTMLAnchorElement>();
    const onClick = async (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a.blind-copy-markdown');
      if (!link) return;

      if (!navigator.clipboard) return;
      event.preventDefault();
      if (copying.has(link)) return;
      copying.add(link);
      const original = link.textContent;
      link.setAttribute('aria-busy', 'true');
      try {
        const markdown = fetch(link.href, { signal: AbortSignal.timeout(10000) }).then(response => {
          if (!response.ok) throw new Error('Markdown unavailable');
          return response.text();
        });

        // Safari requires the clipboard operation itself to start during the click.
        if (typeof ClipboardItem !== 'undefined' && navigator.clipboard.write) {
          await navigator.clipboard.write([
            new ClipboardItem({ 'text/plain': markdown.then(value => new Blob([value], { type: 'text/plain' })) }),
          ]);
        } else {
          await navigator.clipboard.writeText(await markdown);
        }
        link.textContent = 'Скопировано';
      } catch {
        link.textContent = 'Не удалось скопировать';
      } finally {
        link.removeAttribute('aria-busy');
        window.setTimeout(() => {
          link.textContent = original;
          copying.delete(link);
        }, 2000);
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}
