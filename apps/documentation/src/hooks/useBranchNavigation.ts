import { useEffect } from 'react';

export function useBranchNavigation(baseUrl: string) {
  useEffect(() => {
    const onClick = async (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a.blind-branch-target');
      if (!link) return;

      if (window.location.origin !== new URL(link.href).origin) return;
      const currentBase = baseUrl;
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
  }, [baseUrl]);
}
