import { Link } from 'react-router-dom';

interface Props {
  /** pre-select a problem on the booking form */
  problem?: string;
  className?: string;
  onClick?: () => void;
}

/** The one button on the site. Always "Book a Plumber", always to /contact. */
export function BookButton({ problem, className = '', onClick }: Props) {
  const to = problem ? `/contact?problem=${problem}` : '/contact';
  return (
    <Link className={`btn ${className}`.trim()} to={to} onClick={onClick}>
      <span>Book a Plumber</span>
    </Link>
  );
}
