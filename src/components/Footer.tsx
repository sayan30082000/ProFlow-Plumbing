import { Link, useLocation } from 'react-router-dom';
import { business } from '../content/business';
import { two, useNow } from '../lib/clock';
import { MorphMark } from './MorphMark';
import { Led } from './Led';
import { NAV } from './nav';
import { Ph } from './Ph';

const zone = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop()!.replace(/_/g, ' ');
  } catch {
    return '';
  }
})();

/** Analogue face: quartz-style hands that snap each second (no sweep, so nothing to reduce). */
function Dial({ now }: { now: Date }) {
  const s = now.getSeconds();
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;
  return (
    <svg className="dial" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <circle cx="100" cy="100" r="96" className="dial-face" />
      {Array.from({ length: 60 }, (_, i) => (
        <line
          key={i}
          x1="100"
          y1={i % 5 ? 10 : 8}
          x2="100"
          y2={i % 5 ? 15 : 22}
          className={i % 5 ? 'dial-tick' : 'dial-hour'}
          transform={`rotate(${i * 6} 100 100)`}
        />
      ))}
      <line x1="100" y1="112" x2="100" y2="52" className="hand-h" transform={`rotate(${h * 30} 100 100)`} />
      <line x1="100" y1="116" x2="100" y2="28" className="hand-m" transform={`rotate(${m * 6} 100 100)`} />
      <g transform={`rotate(${s * 6} 100 100)`}>
        <line x1="100" y1="124" x2="100" y2="20" className="hand-s" />
        <circle cx="100" cy="100" r="3.5" className="hand-pin" />
      </g>
    </svg>
  );
}

const DAY_TICKS = [
  { at: 0, t: '12am' },
  { at: 25, t: '6am' },
  { at: 50, t: '12pm' },
  { at: 75, t: '6pm' },
  { at: 100, t: '12am' },
];
const hourLabel = (h: number) => (h === 0 || h === 24 ? '12am' : h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`);
const pc = (n: number) => `${n.toFixed(2)}%`;

/** When booked visits next open, said the way a dispatcher would. */
function visitsStatus(now: Date): { open: boolean; text: string } {
  const { days, open, close } = business.visitWindow;
  const d = now.getDay();
  const h = now.getHours() + now.getMinutes() / 60;
  const isDay = (day: number) => (days as readonly number[]).includes(day);
  if (isDay(d) && h >= open && h < close) return { open: true, text: `Booked visits are open now, until ${hourLabel(close)}.` };
  if (isDay(d) && h < open) return { open: false, text: `Booked visits open at ${hourLabel(open)} today.` };
  let ahead = 1;
  while (ahead < 7 && !isDay((d + ahead) % 7)) ahead++;
  const when = ahead === 1 ? 'tomorrow' : new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date(now.getTime() + ahead * 864e5));
  return { open: false, text: `Booked visits open again ${when} at ${hourLabel(open)}.` };
}

/** The day line: a 24-hour strip with the booked-visit hours lit, the emergency line running the whole way, and a marker at now. */
function DayLine({ now }: { now: Date }) {
  const { open, close } = business.visitWindow;
  const pct = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;
  const status = visitsStatus(now);
  return (
    <div className={`dayline${status.open ? ' is-open' : ''}`}>
      <h3 className="label">Today on the line</h3>
      <p className="dl-status">
        {status.text} <span>The emergency line is open right now.</span>
      </p>
      <div className="dl-bar" aria-hidden="true">
        <span className="dl-visits" style={{ left: pc((open / 24) * 100), width: pc(((close - open) / 24) * 100) }} />
        <span className="dl-em" />
        <span className="dl-now" style={{ left: pc(pct) }}>
          <b>Now</b>
        </span>
      </div>
      <div className="dl-ticks" aria-hidden="true">
        {DAY_TICKS.map((k) => (
          <span key={k.at} style={{ left: pc(k.at) }}>{k.t}</span>
        ))}
      </div>
      <p className="dl-key" aria-hidden="true">
        <span className="k-visits">Booked visits {hourLabel(open)}–{hourLabel(close)}</span>
        <span className="k-em">Emergency line, all 24 hours</span>
      </p>
    </div>
  );
}

/** The clock: the visitor's own time, large, beside the emergency line and the day line. Home page only. */
function FooterClock() {
  const now = useNow();
  return (
        <section className="f-clock" aria-labelledby="f-clock-title">
          <Dial now={now} />
          <div className="f-clock-read">
            <h2 id="f-clock-title" className="label">Your local time{zone ? `, ${zone}` : ''}</h2>
            <p className="f-time">
              <time dateTime={now.toISOString()}>
                {two(now.getHours())}:{two(now.getMinutes())}
                <span className="f-sec">:{two(now.getSeconds())}</span>
              </time>
            </p>
            <p className="f-line">
              <Led live />
              <span>
                Emergency line: <Ph>{business.emergencyHours}</Ph>
              </span>
            </p>
          </div>
          <DayLine now={now} />
        </section>
  );
}

/** The footer: the clock on the Home page, then the brand, links, hours, area and the legal note on every page. */
export function Footer() {
  const { pathname } = useLocation();
  return (
    <footer className="site-footer">
      <div className="wrap">
        {pathname === '/' && <FooterClock />}

        <div className="foot">
          <div className="f-brand">
            <MorphMark />
            <p>Emergency repairs, drains, leaks, water heaters, repiping and fixtures. The price is agreed in writing before any work begins.</p>
          </div>
          <nav className="f-col" aria-label="Footer">
            <h2>Pages</h2>
            <ul>
              {NAV.map((n) => (
                <li key={n.to}><Link to={n.to}>{n.label}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="f-col f-col--wide">
            <h2>Hours</h2>
            <p>Booked visits: <Ph>{business.hours}</Ph></p>
            <p>Emergency line: <Ph>{business.emergencyHours}</Ph></p>
            <p className="f-mail">Email: <Ph>{business.email}</Ph></p>
          </div>
          <div className="f-col f-col--wide">
            <h2>Area</h2>
            <p><Ph>{business.serviceArea}</Ph></p>
            <h2>Licence</h2>
            <p>Licence <Ph>{business.licence}</Ph></p>
            <p>Insurance <Ph>{business.insurance}</Ph></p>
          </div>
          <div className="f-legal">
            <p>
              ProFlow Plumbing is a licensed and insured plumbing contractor (Licence <Ph after=").">{business.licence}</Ph> Prices shown
              are starting rates for standard residential jobs. Your final price is quoted on-site and agreed in writing before
              any work begins. Emergency visits outside normal hours may carry an after-hours fee of <Ph after=",">{business.afterHoursFee}</Ph>{' '}
              which we always tell you before dispatch.
            </p>
            <p>© {new Date().getFullYear()} ProFlow Plumbing. Design capstone demo: names, numbers, prices and reviews are sample data.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
