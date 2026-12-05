import Link from '@docusaurus/Link';
import Icon from '../Icon';
import { getSectionRoute, type Section } from '../../navigation/sections';
import styles from './styles.module.css';

export default function SectionCard({ section, version }: { section: Section; version?: string }) {
  return (
    <Link to={getSectionRoute(section)}
      className={[styles.card, section.featured && styles.featured].filter(Boolean).join(' ')}>
      <div className={styles.cardTop}>
        <span className={styles.iconFrame}><Icon name={section.icon} className={styles.cardIcon} /></span>
        {version && <span className={styles.version}>v{version}</span>}
      </div>
      <h3>{section.title}</h3>
      <p>{section.description}</p>
      {section.tags && <div className={styles.tags}>{section.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}
      <div className={styles.cardBottom}>
        <span>{section.details}</span>
        <Icon name="arrow" className={styles.arrow} />
      </div>
    </Link>
  );
}
