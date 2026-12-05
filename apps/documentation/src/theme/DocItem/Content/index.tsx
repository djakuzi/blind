import { useEffect } from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import type { Props } from '@theme/DocItem/Content';
import OriginalContent from '@theme-original/DocItem/Content';
import { recordRecentDocument } from '../../../navigation/recentDocuments';

import PlatformNavigation from '../../../components/PlatformNavigation';
import { useReadingMode } from '../../../hooks/useReadingMode';

export default function DocItemContent(props: Props) {
  const { metadata } = useDoc();
  const { siteConfig } = useDocusaurusContext();
  const { reading, toggleReading } = useReadingMode();

  useEffect(() => {
    recordRecentDocument(siteConfig.baseUrl, metadata.permalink, metadata.title);
  }, [siteConfig.baseUrl, metadata.permalink, metadata.title]);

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
      <PlatformNavigation documentId={metadata.id} reading={reading} />
      <OriginalContent {...props} />
    </>
  );
}
