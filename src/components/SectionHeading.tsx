import type { ReactNode } from 'react';

interface Props {
  id: string;
  label: string;
  title: ReactNode;
  aside?: ReactNode;
  as?: 'h1' | 'h2';
}

/** The approved section head: a short channel label, an uppercase condensed title, and a note set off to the right. */
export function SectionHeading({ id, label, title, aside, as: H = 'h2' }: Props) {
  return (
    <div className="sec-head">
      <div>
        <p className="label">{label}</p>
        <H id={id}>{title}</H>
      </div>
      {aside && <div className="aside">{aside}</div>}
    </div>
  );
}
