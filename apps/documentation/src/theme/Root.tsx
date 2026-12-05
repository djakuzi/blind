import type { ReactNode } from 'react';
import { useLocation } from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useBranchNavigation } from '../hooks/useBranchNavigation';
import { useCopyMarkdown } from '../hooks/useCopyMarkdown';
import { useReadingProgress } from '../hooks/useReadingProgress';

export default function Root({ children }: { children: ReactNode }) {
  const { siteConfig } = useDocusaurusContext();
  const location = useLocation();

  useBranchNavigation(siteConfig.baseUrl);
  useCopyMarkdown();
  useReadingProgress(location.pathname);

  return <>{children}</>;
}
