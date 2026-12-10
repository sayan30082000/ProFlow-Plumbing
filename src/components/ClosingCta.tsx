import { business } from '../content/business';
import { photos } from '../content/photos';
import { BookButton } from './Button';
import { CallLink } from './CallLink';
import { Kinetic } from './Kinetic';
import { Ph } from './Ph';
import { Photo } from './Photo';

/** The approved closing panel: a cyan rule along its top edge, a night photo fading in from the right,
 *  and a small "signal" meter beside the emergency line (the section's one loop). */
export function ClosingCta({ title = 'Whatever the hour, ring the line.' }: { title?: string }) {
  return (
    <section className="closing" aria-labelledby="book-title">
      <div className="wrap">
        <div className="closing-in">
          <Photo photo={photos.tapDark} sizes="(max-width: 767px) 100vw, 60vw" widths={[640, 1200]} className="closing-photo" decorative position="60% 40%" />
          <div className="closing-copy">
            <p className="label label--signal">
              <span className="signal" aria-hidden="true">
                <i /><i /><i /><i />
              </span>
              <span>Emergency line: <Ph>{business.emergencyHours}</Ph></span>
            </p>
            <h2 id="book-title"><Kinetic text={title} /></h2>
            <p>
              Book a visit online at a time that suits you, or call if water is coming through right now.
              Booked visits: <Ph after=".">{business.hours}</Ph>
            </p>
          </div>
          <div className="closing-act cta-stack">
            <BookButton />
            <CallLink big />
          </div>
        </div>
      </div>
    </section>
  );
}
