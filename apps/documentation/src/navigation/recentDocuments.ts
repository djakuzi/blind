export interface RecentDocument {
  to: string;
  title: string;
}

const limit = 5;
const storageKey = (baseUrl: string) => `blind-docs:recent:${baseUrl}`;

export function readRecentDocuments(baseUrl: string): RecentDocument[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey(baseUrl)) ?? '[]');
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is RecentDocument =>
      typeof item?.to === 'string' &&
      /^\/(?!\/)[^?#\\\x00-\x1f]+\/$/.test(item.to) &&
      typeof item.title === 'string' && item.title.trim().length > 0
    ).slice(0, limit);
  } catch {
    return [];
  }
}

export function recordRecentDocument(baseUrl: string, permalink: string, title: string): void {
  if (!permalink.startsWith(baseUrl) || !title.trim()) return;
  const to = '/' + permalink.slice(baseUrl.length).replace(/^\/+|\/+$/g, '') + '/';
  if (to === '//') return;
  const documents = [{ to, title }, ...readRecentDocuments(baseUrl).filter(item => item.to !== to)].slice(0, limit);
  try {
    localStorage.setItem(storageKey(baseUrl), JSON.stringify(documents));
  } catch {
    // History is optional when storage is disabled.
  }
}

export function clearRecentDocuments(baseUrl: string): void {
  try {
    localStorage.removeItem(storageKey(baseUrl));
  } catch {
    // Storage may be disabled.
  }
}
