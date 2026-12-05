import { useEffect, useRef } from 'react';
import Link from '@docusaurus/Link';
import { getDocumentRoute } from '../config/documents';

const setupId = 'docs/apps/client/projectSetup/';
const platformPages = [
  { title: 'Обзор', id: 'index', to: getDocumentRoute(setupId + 'index') },
  { title: 'CLI', id: 'sections/cli', to: getDocumentRoute(setupId + 'sections/cli') },
  { title: 'Web', id: 'sections/web', to: getDocumentRoute(setupId + 'sections/web') },
  { title: 'Desktop', id: 'sections/desktop', to: getDocumentRoute(setupId + 'sections/desktop') },
  { title: 'Android', id: 'sections/android', to: getDocumentRoute(setupId + 'sections/android') },
  { title: 'iOS', id: 'sections/ios', to: getDocumentRoute(setupId + 'sections/ios') },
] as const;

export default function PlatformNavigation({ documentId, reading }: { documentId: string; reading: boolean }) {
  const platformTabs = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = platformTabs.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;

    const container = nav.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.left < container.left) nav.scrollLeft += item.left - container.left;
    if (item.right > container.right) nav.scrollLeft += item.right - container.right;
  }, [documentId, reading]);
  if (!platformPages.some(page => setupId + page.id === documentId)) return null;

  return (
        <nav ref={platformTabs} className="blind-platform-tabs" aria-label="Разворачивание по платформам">
          {platformPages.map(page => (
            <Link key={page.id} to={page.to}
              aria-current={documentId === setupId + page.id ? 'page' : undefined}>
              {page.title}
            </Link>
          ))}
        </nav>
  );
}
