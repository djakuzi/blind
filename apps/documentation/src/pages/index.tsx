import { Fragment } from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Icon from '../components/Icon';
import SectionCard from '../components/home/SectionCard';
import DocumentLink from '../components/home/DocumentLink';
import RecentDocuments from '../components/home/RecentDocuments';
import { getSectionRoute, sectionGroups } from '../navigation/sections';
import styles from './index.module.css';

function focusSearch() {
  document.querySelector<HTMLButtonElement>('.blind-search-trigger')?.click();
}

export default function HomePage() {
  const { siteConfig } = useDocusaurusContext();
  const versions = siteConfig.customFields?.applicationVersions as Record<string, string> | undefined;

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

        {sectionGroups.map(group => (
          <Fragment key={group.id}>
            {group.id === 'other' && <RecentDocuments baseUrl={siteConfig.baseUrl} className={styles.section} />}
            <section aria-labelledby={group.id + '-sections'} className={styles.section}>
              <h2 id={group.id + '-sections'}>{group.title}</h2>
              <div className={group.id === 'other' ? styles.links : styles.grid}>
                {group.sections.map(section => group.id === 'other'
                  ? <DocumentLink key={getSectionRoute(section)} to={getSectionRoute(section)}
                      title={section.title} description={section.description} icon={section.icon} />
                  : <SectionCard key={getSectionRoute(section)} section={section}
                      version={section.application ? versions?.[section.application] : undefined} />)}
              </div>
            </section>
          </Fragment>
        ))}

        <footer className={styles.footer}>
          <span>Blind</span>
          <span aria-hidden="true">·</span>
          <a href="https://github.com/djakuzi/blind">GitHub</a>
        </footer>
      </main>
    </Layout>
  );
}
