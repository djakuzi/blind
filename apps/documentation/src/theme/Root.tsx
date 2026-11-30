import { useEffect, type ReactNode } from 'react';
import { useLocation } from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

export default function Root({ children }: { children: ReactNode }) {
  const { siteConfig } = useDocusaurusContext();
  const location = useLocation();

  useEffect(() => {
    const onClick = async (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a.blind-branch-target, a.blind-copy-markdown');
      if (!link) return;

      if (link.classList.contains('blind-copy-markdown')) {
        if (!navigator.clipboard) return;
        event.preventDefault();
        const original = link.textContent;
        try {
          const response = await fetch(link.href);
          if (!response.ok) throw new Error('Markdown unavailable');
          await navigator.clipboard.writeText(await response.text());
          link.textContent = 'Скопировано';
        } catch {
          link.textContent = 'Не удалось скопировать';
        }
        window.setTimeout(() => { link.textContent = original; }, 2000);
        return;
      }

      if (window.location.origin !== new URL(link.href).origin) return;
      const currentBase = siteConfig.baseUrl;
      const currentPath = window.location.pathname;
      if (!currentPath.startsWith(currentBase)) return;
      event.preventDefault();

      const destination = new URL(link.href);
      const relativePath = currentPath.slice(currentBase.length);
      const candidate = new URL(relativePath, destination);
      try {
        const response = await fetch(candidate, { method: 'HEAD', signal: AbortSignal.timeout(2500) });
        if (response.ok && !response.redirected) {
          candidate.hash = window.location.hash;
          candidate.search = window.location.search;
          window.location.assign(candidate);
          return;
        }
      } catch {
        // If the target document cannot be confirmed, open the target branch home.
      }
      window.location.assign(destination);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [siteConfig.baseUrl]);

  useEffect(() => {
    const article = document.querySelector('.theme-doc-markdown');
    if (!article) return;
    const progress = document.createElement('div');
    progress.className = 'blind-reading-progress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.append(progress);
    const update = () => {
      const rect = article.getBoundingClientRect();
      const available = Math.max(1, rect.height - window.innerHeight);
      const value = Math.min(1, Math.max(0, -rect.top / available));
      progress.style.transform = `scaleX(${value})`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      progress.remove();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [location.pathname]);

  return <>{children}</>;
}
