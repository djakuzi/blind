import { useCallback, useEffect, useRef } from 'react';
import { useLocation } from '@docusaurus/router';
import OriginalSearchBar from '@theme-original/SearchBar';
import styles from './styles.module.css';

export default function SearchBar() {
  const dialog = useRef<HTMLDialogElement>(null);
  const location = useLocation();

  const open = useCallback(() => {
    const modal = dialog.current;
    if (!modal || modal.open) return;
    modal.showModal();
    const input = modal.querySelector<HTMLInputElement>('.navbar__search-input');
    if (input) {
      input.placeholder = 'Поиск по документации';
      input.setAttribute('aria-label', 'Поиск по документации');
      input.focus();
    }
  }, []);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, [open]);

  useEffect(() => {
    dialog.current?.close();
  }, [location.pathname, location.search, location.hash, location.key]);

  return (
    <>
      <button type="button" className={`blind-search-trigger ${styles.trigger}`}
        onClick={open} aria-label="Поиск по документации" aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" />
        </svg>
        <span>Поиск</span><kbd>Ctrl / ⌘ K</kbd>
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="blind-search-title"
        onKeyDownCapture={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            dialog.current?.close();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}>
        <div className={styles.panel}>
          <div className={styles.header}>
            <h2 id="blind-search-title">Поиск по документации</h2>
            <button type="button" className={styles.close} onClick={() => dialog.current?.close()}
              aria-label="Закрыть поиск">Esc</button>
          </div>
          <OriginalSearchBar />
          <div className={styles.hint}>
            <span><kbd>↑</kbd> <kbd>↓</kbd> Навигация</span>
            <span><kbd>↵</kbd> Открыть</span>
            <span><kbd>Esc</kbd> Закрыть</span>
          </div>
        </div>
      </dialog>
    </>
  );
}
