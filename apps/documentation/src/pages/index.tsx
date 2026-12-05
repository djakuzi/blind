import { useEffect, useState, type ReactNode } from 'react';
import { clearRecentDocuments, readRecentDocuments, type RecentDocument } from '../navigation/recentDocuments';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import styles from './index.module.css';

type IconName = 'code' | 'game' | 'engine' | 'client' | 'workflow' | 'agents' | 'about' | 'history' | 'docs' | 'search' | 'arrow';

const iconPaths: Record<IconName, ReactNode> = {
  code: <><path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 4l-4 16" /></>,
  game: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></>,
  engine: <><path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5" /></>,
  client: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></>,
  workflow: <><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="15" y="15" width="6" height="6" rx="1" /><path d="M6 9v9h9M9 6h9v9" /></>,
  agents: <><rect x="4" y="7" width="16" height="13" rx="3" /><path d="M12 7V3M9 13h.01M15 13h.01M9 17h6M2 11v5M22 11v5" /></>,
  about: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  history: <><path d="M3 12a9 9 0 1 1 2.7 6.4M3 5v7h7M12 7v5l3 2" /></>,
  docs: <><path d="M12 6C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2zM12 6v15" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></>,
  arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
};

function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      focusable="false">
      {iconPaths[name]}
    </svg>
  );
}

interface Section {
  title: string;
  description: string;
  to: string;
  icon: IconName;
  application?: string;
  featured?: boolean;
  tags?: string[];
  details?: string;
}

const sections: Section[] = [
  {
    title: 'Клиент',
    description: 'Разворачивание, архитектура, интерфейс и разработка клиентского приложения.',
    to: '/client/',
    icon: 'client',
    application: 'client',
    featured: true,
    tags: ['Vue', 'TypeScript', 'Capacitor', 'Electron'],
    details: 'Архитектура · Интерфейс · Разработка',
  },
  {
    title: 'Игра',
    description: 'Концепция Blind, правила боя, игровые режимы и архитектура симуляции.',
    to: '/game/',
    icon: 'game',
    details: 'Механики · Симуляция · Состояние',
  },
  {
    title: 'Движок',
    description: 'Техническая архитектура Engine, физика, игровое время и рендеринг.',
    to: '/engine/',
    icon: 'engine',
    details: 'ECS · Физика · Рендеринг',
  },
  {
    title: 'Код',
    description: 'Общие соглашения TypeScript, форматирование и проверки приложений и модулей.',
    to: '/code/',
    icon: 'code',
    details: 'TypeScript · Prettier · ESLint',
  },
  {
    title: 'Процесс работы',
    description: 'Git, реквесты, задачи, CI и общие правила разработки.',
    to: '/workflow/',
    icon: 'workflow',
    details: 'Git · CI/CD · Pull Requests',
  },
  {
    title: 'AI-агенты',
    description: 'Инструкции, навыки и правила взаимодействия с агентами.',
    to: '/agents/',
    icon: 'agents',
    details: 'AGENTS · Skills',
  },
];

const otherSections: Section[] = [
  { title: 'О проекте', description: 'Общая информация о Blind', to: '/about/', icon: 'about' },
  { title: 'Работа над проектом', description: 'Общие правила и правила приложений', to: '/contributing/', icon: 'workflow' },
  { title: 'История изменений', description: 'Changelog проекта', to: '/changelog/', icon: 'history' },
  { title: 'Сайт документации', description: 'Устройство и сопровождение сайта', to: '/documentation/', icon: 'docs' },
];

function focusSearch() {
  document.querySelector<HTMLButtonElement>('.blind-search-trigger')?.click();
}

export default function HomePage() {
  const { siteConfig } = useDocusaurusContext();
  const versions = siteConfig.customFields?.applicationVersions as Record<string, string> | undefined;
  const [recent, setRecent] = useState<RecentDocument[]>([]);

  useEffect(() => {
    setRecent(readRecentDocuments(siteConfig.baseUrl));
  }, [siteConfig.baseUrl]);

  return (
    <Layout title="Документация проекта" description="Документация разработки Blind">
      <main className={styles.page}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}><span className={styles.brandPoint} /> BLIND / DOCUMENTATION</p>
          <h1>Документация проекта</h1>
          <p className={styles.intro}>Архитектура, разработка и правила работы с Blind.</p>
          <button type="button" className={styles.search} onClick={focusSearch}>
            <Icon name="search" className={styles.searchIcon} />
            <span>Поиск по документации</span>
            <kbd className={styles.shortcut}>Ctrl / ⌘ K</kbd>
          </button>
        </header>

        <section aria-labelledby="main-sections" className={styles.section}>
          <h2 id="main-sections">Основные разделы</h2>
          <div className={styles.grid}>
            {sections.map((item) => {
              const version = item.application ? versions?.[item.application] : undefined;

              return (
                <Link key={item.to} to={item.to}
                  className={[styles.card, item.featured && styles.featured].filter(Boolean).join(' ')}>
                  <div className={styles.cardTop}>
                    <span className={styles.iconFrame}><Icon name={item.icon} className={styles.cardIcon} /></span>
                    {version && <span className={styles.version}>v{version}</span>}
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  {item.tags && <div className={styles.tags}>{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
                  <div className={styles.cardBottom}>
                    <span>{item.details}</span>
                    <Icon name="arrow" className={styles.arrow} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {recent.length > 0 && (
          <section aria-labelledby="recent-documents" className={styles.section}>
            <div className="blind-recent-heading">
              <h2 id="recent-documents">Недавно открытые</h2>
              <button type="button" className="blind-reading-toggle" onClick={() => {
                clearRecentDocuments(siteConfig.baseUrl);
                setRecent([]);
              }}>Очистить</button>
            </div>
            <div className={styles.otherList}>
              {recent.map(item => (
                <Link key={item.to} to={item.to} className={styles.otherLink}>
                  <Icon name="history" className={styles.otherIcon} />
                  <div className={styles.otherText}><h3>{item.title}</h3></div>
                  <Icon name="arrow" className={styles.arrow} />
                </Link>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="other-sections" className={styles.section}>
          <h2 id="other-sections">Прочее</h2>
          <div className={styles.otherList}>
            {otherSections.map((item) => (
              <Link key={item.to} to={item.to} className={styles.otherLink}>
                <Icon name={item.icon} className={styles.otherIcon} />
                <div className={styles.otherText}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                <Icon name="arrow" className={styles.arrow} />
              </Link>
            ))}
          </div>
        </section>

        <footer className={styles.footer}>
          <span>Blind</span>
          <span aria-hidden="true">·</span>
          <a href="https://github.com/djakuzi/blind">GitHub</a>
        </footer>
      </main>
    </Layout>
  );
}
