import { useEffect, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import type { Props } from '@theme/DocItem/Content';
import OriginalContent from '@theme-original/DocItem/Content';
import { recordRecentDocument } from '../../../navigation/recentDocuments';

const setupId = 'docs/apps/client/projectSetup/';
const setupPath = '/client/projectSetup/';
const platformPages = [
  { title: 'Обзор', id: 'index', to: setupPath },
  { title: 'CLI', id: 'sections/cli', to: setupPath + 'sections/cli/' },
  { title: 'Web', id: 'sections/web', to: setupPath + 'sections/web/' },
  { title: 'Desktop', id: 'sections/desktop', to: setupPath + 'sections/desktop/' },
  { title: 'Android', id: 'sections/android', to: setupPath + 'sections/android/' },
  { title: 'iOS', id: 'sections/ios', to: setupPath + 'sections/ios/' },
] as const;

const readingKey = 'blind-docs:reading-mode';

export default function DocItemContent(props: Props) {
  const { metadata } = useDoc();
  const { siteConfig } = useDocusaurusContext();
  const [reading, setReading] = useState(false);
  const platformTabs = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      setReading(sessionStorage.getItem(readingKey) === 'true');
    } catch {
      // The reading mode remains available without persistent storage.
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('blind-reading-mode', reading);
    return () => document.documentElement.classList.remove('blind-reading-mode');
  }, [reading]);

  useEffect(() => {
    recordRecentDocument(siteConfig.baseUrl, metadata.permalink, metadata.title);
  }, [siteConfig.baseUrl, metadata.permalink, metadata.title]);

  useEffect(() => {
    const nav = platformTabs.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;

    const container = nav.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.left < container.left) nav.scrollLeft += item.left - container.left;
    if (item.right > container.right) nav.scrollLeft += item.right - container.right;
  }, [metadata.id, reading]);

  function toggleReading() {
    const next = !reading;
    setReading(next);
    try {
      sessionStorage.setItem(readingKey, String(next));
    } catch {
      // The current page still reflects the chosen mode.
    }
  }

  const isSetup = platformPages.some(page => setupId + page.id === metadata.id);

  return (
    <>
      <div className="blind-document-toolbar">
        <button type="button" className="blind-reading-toggle" aria-pressed={reading}
          onClick={toggleReading}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M7 8h10M7 12h10M7 16h7" />
          </svg>
          {reading ? 'Выйти из режима чтения' : 'Режим чтения'}
        </button>
      </div>
      {isSetup && (
        <nav ref={platformTabs} className="blind-platform-tabs" aria-label="Разворачивание по платформам">
          {platformPages.map(page => (
            <Link key={page.id} to={page.to}
              aria-current={metadata.id === setupId + page.id ? 'page' : undefined}>
              {page.title}
            </Link>
          ))}
        </nav>
      )}
      <OriginalContent {...props} />
    </>
  );
}
