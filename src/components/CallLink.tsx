import { Link } from 'react-router-dom';
import { business, telHref } from '../content/business';
import { Ph } from './Ph';

interface Props {
  className?: string;
  big?: boolean;
  onClick?: () => void;
}

/**
 * The secondary action: a text link, never a button. While the number is still a token it goes
 * to /contact (where the booking form is); once a real number is set it becomes a tel: link.
 */
export function CallLink({ className = '', big = false, onClick }: Props) {
  const href = telHref();
  const cls = `tel${big ? ' tel--big' : ''} ${className}`.trim();
  const body = (
    <>
      Call <Ph>{business.phone}</Ph>
    </>
  );
  return href ? (
    <a className={cls} href={href} onClick={onClick}>{body}</a>
  ) : (
    <Link className={cls} to="/contact" onClick={onClick}>{body}</Link>
  );
}
