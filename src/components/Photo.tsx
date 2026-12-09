import { photoSrcSet, photoUrl, type Photo as P } from '../content/photos';

interface Props {
  photo: P;
  sizes: string;
  widths?: number[];
  className?: string;
  /** hero/above-the-fold images load eagerly */
  eager?: boolean;
  /** decorative copies (e.g. the torch-lit layer) get empty alt */
  decorative?: boolean;
  /** show a small "Placeholder photo" tag (off: the Unsplash photos stand in as sample imagery) */
  tag?: boolean;
  position?: string;
}

/** A hot-linked Unsplash placeholder with its "Placeholder photo" tag. */
export function Photo({ photo, sizes, widths = [640, 1024, 1600], className = '', eager = false, decorative = false, tag = false, position }: Props) {
  return (
    <figure className={`photo ${className}`.trim()}>
      <img
        src={photoUrl(photo.id, widths[widths.length - 1])}
        srcSet={photoSrcSet(photo.id, widths)}
        sizes={sizes}
        alt={decorative ? '' : photo.alt}
        width={photo.w}
        height={photo.h}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        style={position ? { objectPosition: position } : undefined}
      />
      {tag && <figcaption className="photo-tag">Placeholder photo</figcaption>}
    </figure>
  );
}
