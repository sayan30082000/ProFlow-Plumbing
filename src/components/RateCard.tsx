import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { jobPrices } from '../content/prices';
import { Kinetic } from './Kinetic';

/** Rate-card filters: one chip per kind of job; picking one lights its rows and dims the rest (the layout never jumps). */
const JOB_FILTERS = [
  { slug: 'all', label: 'All jobs' },
  { slug: 'emergency-repairs', label: 'Call-outs' },
  { slug: 'drain-cleaning', label: 'Drains' },
  { slug: 'leak-detection', label: 'Leaks' },
  { slug: 'pipe-repair', label: 'Pipes' },
  { slug: 'fixtures', label: 'Fixtures' },
  { slug: 'water-heaters', label: 'Water heaters' },
] as const;

const dollars = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** "What most jobs start at": the 12-job rate card with filter chips. Used on Pricing and Services. */
export function RateCard({ titleId = 'jobs-title' }: { titleId?: string }) {
  const [pick, setPick] = useState<string>('all');
  const summary = useMemo(() => {
    const rows = pick === 'all' ? jobPrices : jobPrices.filter((j) => j.slug === pick);
    const lows = rows.map((j) => dollars(j.from)).filter((n): n is number => n !== null);
    const from = lows.length ? `from $${Math.min(...lows).toLocaleString('en-US')}` : 'priced on site';
    return `${rows.length} ${rows.length === 1 ? 'job' : 'jobs'}, ${from}`;
  }, [pick]);

  return (
    <section className="sec sec--tight" aria-labelledby={titleId}>
      <div className="wrap jobs-grid">
        <div className="jobs-intro">
          <p className="label">Common jobs</p>
          <h2 id={titleId}><Kinetic text="What most jobs start at." /></h2>
          <p>Standard parts and labour included. Bigger or unusual jobs are priced on site, in writing, before anything starts.</p>
        </div>
        <div className="jobs-box">
          <div className="chips" role="group" aria-label="Show jobs for">
            {JOB_FILTERS.map((f) => (
              <button key={f.slug} type="button" className="chip" aria-pressed={pick === f.slug} onClick={() => setPick(f.slug)}>
                {f.label}
              </button>
            ))}
            <p className="chips-sum" aria-live="polite">{summary}</p>
          </div>
          <table className="jobs" data-filter={pick === 'all' ? undefined : pick}>
            <caption className="sr">Starting prices for common plumbing jobs</caption>
            <thead>
              <tr><th scope="col">Job</th><th scope="col">Usual time</th><th scope="col">From</th></tr>
            </thead>
            <tbody>
              {jobPrices.map((j) => (
                <tr key={j.job} data-match={pick === 'all' || pick === j.slug ? '' : undefined}>
                  <th scope="row"><Link className="jobs-link" to={`/services#${j.slug}`}>{j.job}</Link><span className="jobs-time">{j.time}</span></th>
                  <td>{j.time}</td>
                  <td>{j.from}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
