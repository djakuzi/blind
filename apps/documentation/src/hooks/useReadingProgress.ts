import { useEffect } from 'react';

export function useReadingProgress(pathname: string) {
  useEffect(() => {
    const article = document.querySelector('.theme-doc-markdown');
    if (!article) return;
    const progress = document.createElement('div');
    progress.className = 'blind-reading-progress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.append(progress);
    const update = () => {
      const rect = article.getBoundingClientRect();
      const top = document.querySelector('.navbar')?.getBoundingClientRect().bottom ?? 0;
      const visibleHeight = Math.max(1, window.innerHeight - Math.max(0, top));
      const available = rect.height - visibleHeight;
      const value = available <= 0
        ? Number(rect.bottom <= window.innerHeight)
        : Math.min(1, Math.max(0, (Math.max(0, top) - rect.top) / available));
      progress.style.transform = `scaleX(${value})`;
    };
    const observer = new ResizeObserver(update);
    observer.observe(article);
    const navbar = document.querySelector('.navbar');
    if (navbar) observer.observe(navbar);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      progress.remove();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pathname]);
}
