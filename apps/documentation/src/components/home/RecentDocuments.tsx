import { useEffect, useState } from 'react';
import { clearRecentDocuments, readRecentDocuments, type RecentDocument } from '../../navigation/recentDocuments';
import DocumentLink from './DocumentLink';
import styles from './styles.module.css';

export default function RecentDocuments({ baseUrl, className }: { baseUrl: string; className?: string }) {
  const [recent, setRecent] = useState<RecentDocument[]>([]);

  useEffect(() => {
    setRecent(readRecentDocuments(baseUrl));
  }, [baseUrl]);

  if (!recent.length) return null;

  return (
    <section aria-labelledby="recent-documents" className={className}>
      <div className="blind-recent-heading">
        <h2 id="recent-documents">Недавно открытые</h2>
        <button type="button" className="blind-reading-toggle" onClick={() => {
          clearRecentDocuments(baseUrl);
          setRecent([]);
        }}>Очистить</button>
      </div>
      <div className={styles.otherList}>
        {recent.map(item => <DocumentLink key={item.to} {...item} icon="history" />)}
      </div>
    </section>
  );
}
