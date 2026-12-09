import { Link } from 'react-router-dom';
import { business } from '../content/business';
import { two, useNow } from '../lib/clock';
import { Brand } from './Brand';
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

/** The clock footer: the visitor's own time, large, beside the emergency line. */
export function Footer() {
  const now = useNow();
  const year = now.getFullYear();
  return (
    <footer className="site-footer">
      <div className="wrap">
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
        </section>

        <div className="foot">
          <div className="f-brand">
            <Brand />
            <p>Emergency repairs, drains, leaks, water heaters, repiping and fixtures. The price is agreed in writing before any work begins.</p>
          </div>
          <nav className="f-col" aria-label="Footer">
            <h2>Pages</h2>
            <ul>
              <li><Link to="/">Home</Link></li>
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
            <p>© {year} ProFlow Plumbing. Design capstone demo: names, numbers, prices and reviews are sample data.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
