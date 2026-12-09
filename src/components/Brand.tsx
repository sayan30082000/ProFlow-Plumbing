import { Link } from 'react-router-dom';

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="brand" to="/" onClick={onClick} aria-label="ProFlow Plumbing, home">
      <img src={`${import.meta.env.BASE_URL}brand/proflow-mark.png`} alt="" width="593" height="829" decoding="async" />
      <span>ProFlow Plumbing</span>
    </Link>
  );
}
