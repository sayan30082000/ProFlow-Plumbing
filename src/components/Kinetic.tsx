import { Fragment, type CSSProperties } from 'react';

/**
 * Kinetic type (moodboard: Tovmach "designing and building web experiences"): each word sits in a
 * clipped slot and rises into place. The words stay plain text in the DOM, so the heading reads normally.
 * Hero headings play on load; every other heading plays when its block scrolls into view (lib/reveal.ts).
 */
export function Kinetic({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(' ');
  return (
    <span className="kt">
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w">
            <span style={{ '--wi': start + i } as CSSProperties}>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  );
}
