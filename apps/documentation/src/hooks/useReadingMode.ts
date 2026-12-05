import { useEffect, useState } from 'react';

const readingKey = 'blind-docs:reading-mode';

export function useReadingMode() {
  const [reading, setReading] = useState(false);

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

  function toggleReading() {
    const next = !reading;
    setReading(next);
    try {
      sessionStorage.setItem(readingKey, String(next));
    } catch {
      // The current page still reflects the chosen mode.
    }
  }

  return { reading, toggleReading };
}
