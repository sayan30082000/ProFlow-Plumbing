import { Link } from 'react-router-dom';

interface Props {
  /** pre-select a problem on the booking form */
  problem?: string;
  className?: string;
  onClick?: () => void;
  /** the header's morphing water button: the corners round to a pill, water rises to fill it, the drop morphs into an arrow */
  morph?: boolean;
}

/** The one button on the site. Always "Book a Plumber", always to /contact. */
export function BookButton({ problem, className = '', onClick, morph = false }: Props) {
  const to = problem ? `/contact?problem=${problem}` : '/contact';
  if (!morph) {
    return (
      <Link className={`btn ${className}`.trim()} to={to} onClick={onClick}>
        <span>Book a Plumber</span>
      </Link>
    );
  }
  return (
    <Link className={`btn btn-morph ${className}`.trim()} to={to} onClick={onClick}>
      {/* the water: a wave twice the button's width, sliding sideways while it rises */}
      <span className="bm-water" aria-hidden="true">
        <svg viewBox="0 0 240 40" preserveAspectRatio="none" focusable="false">
          <path d="M0 8 C20 0 40 0 60 8 S100 16 120 8 S160 0 180 8 S220 16 240 8 V40 H0 Z" />
        </svg>
      </span>
      {/* a drop that morphs into a "go" arrow: both paths share one command list, so the shape can travel between them */}
      <svg className="bm-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 3C12 3 6 10 6 14C6 17.3 8.7 20 12 20C15.3 20 18 17.3 18 14C18 10 12 3 12 3Z" />
      </svg>
      <span className="bm-text">Book a Plumber</span>
    </Link>
  );
}
