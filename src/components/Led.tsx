/** The status light. `live` adds the slow pulse ring (off under reduced motion). */
export function Led({ live = false, className = '' }: { live?: boolean; className?: string }) {
  return <span className={`led${live ? ' led--live' : ''} ${className}`.trim()} aria-hidden="true" />;
}
