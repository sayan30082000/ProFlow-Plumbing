import { business } from '../content/business';
import { BookButton } from './Button';
import { CallLink } from './CallLink';
import { Led } from './Led';
import { Kinetic } from './Kinetic';
import { Ph } from './Ph';

/** The approved closing panel, with a cyan rule along its top edge. */
export function ClosingCta({ title = 'Whatever the hour, ring the line.' }: { title?: string }) {
  return (
    <section className="closing" aria-labelledby="book-title">
      <div className="wrap">
        <div className="closing-in">
          <div className="closing-copy">
            <p className="label label--led">
              <Led />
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
