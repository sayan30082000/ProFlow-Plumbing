import { business } from '../content/business';
import { isLate, two, useNow } from '../lib/clock';
import { Led } from './Led';
import { Ph } from './Ph';

/**
 * The approved status panel. The clock is the visitor's own local time (a fact we can show);
 * everything about ProFlow's hours and arrival times is a token until the client fills it in.
 */
export function StatusPanel() {
  const now = useNow();
  const late = isLate(now);
  return (
    <aside className="status" aria-label="Emergency line status">
      <p className="st-head">
        <Led live />
        Emergency line
      </p>
      <dl>
        <div>
          <dt>Your local time</dt>
          <dd>
            <time className="clock" dateTime={now.toISOString()}>
              {two(now.getHours())}:{two(now.getMinutes())}
              <span className="clock-s">:{two(now.getSeconds())}</span>
            </time>
          </dd>
        </div>
        <div>
          <dt>Line open</dt>
          <dd><Ph>{business.emergencyHours}</Ph></dd>
        </div>
        <div>
          <dt>Arrival time</dt>
          <dd><Ph>{business.responseTime}</Ph></dd>
        </div>
      </dl>
      <p className="st-note" aria-live="off">
        {late
          ? 'It’s late where you are. If there’s an after-hours fee, we tell you before anyone is sent.'
          : 'Emergency visits outside normal hours may carry an after-hours fee. We always tell you before anyone is sent.'}
      </p>
    </aside>
  );
}
