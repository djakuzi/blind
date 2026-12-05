import Link from '@docusaurus/Link';
import Icon from '../Icon';
import type { SectionIcon } from '../../navigation/sections';
import styles from './styles.module.css';

interface Props {
  to: string;
  title: string;
  icon: SectionIcon;
  description?: string;
}

export default function DocumentLink({ to, title, icon, description }: Props) {
  return (
    <Link to={to} className={styles.otherLink}>
      <Icon name={icon} className={styles.otherIcon} />
      <div className={styles.otherText}>
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>
      <Icon name="arrow" className={styles.arrow} />
    </Link>
  );
}
