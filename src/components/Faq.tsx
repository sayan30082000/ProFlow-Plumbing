import type { ReactNode } from 'react';
import { Plus } from './Icons';

export interface QA {
  q: string;
  a: ReactNode;
}

/** Native <details>, so it works with keyboard and without JS. */
export function Faq({ items }: { items: QA[] }) {
  return (
    <div className="faq-list">
      {items.map((it) => (
        <details key={it.q}>
          <summary>
            <span>{it.q}</span>
            <Plus />
          </summary>
          <div className="faq-a">{it.a}</div>
        </details>
      ))}
    </div>
  );
}
