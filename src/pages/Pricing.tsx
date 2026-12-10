import { useMemo, useState } from 'react';
import { business } from '../content/business';
import { Link } from 'react-router-dom';
import { pricingFaq } from '../content/faq';
import { jobPrices } from '../content/prices';
import { ClosingCta } from '../components/ClosingCta';
import { Faq } from '../components/Faq';
import { Ph } from '../components/Ph';
import { PricingCards } from '../components/PricingCard';
import { SectionHeading } from '../components/SectionHeading';
import { Seo } from '../components/Seo';
import { Kinetic } from '../components/Kinetic';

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

export default function Pricing() {
  const [pick, setPick] = useState<string>('all');
  const summary = useMemo(() => {
    const rows = pick === 'all' ? jobPrices : jobPrices.filter((j) => j.slug === pick);
    const lows = rows.map((j) => dollars(j.from)).filter((n): n is number => n !== null);
    const from = lows.length ? `from $${Math.min(...lows).toLocaleString('en-US')}` : 'priced on site';
    return `${rows.length} ${rows.length === 1 ? 'job' : 'jobs'}, ${from}`;
  }, [pick]);
  return (
    <>
      <Seo
        title="Pricing: service call, drain clear, home care plan"
        description="ProFlow Plumbing starting prices for a service call, a drain clear and the Home Care Plan. The final price is always agreed in writing before any work begins."
        path="/pricing"
      />
      <section className="sec page-top" aria-labelledby="page-title">
        <div className="wrap">
          <SectionHeading
            as="h1"
            id="page-title"
            label="Pricing"
            title="Know the starting price before we knock."
            aside={<p>Starting rates for standard residential jobs. Your plumber sees the job, then agrees the final price with you in writing.</p>}
          />
          <PricingCards headingLevel={2} />
        </div>
      </section>

      <section className="sec sec--tight" aria-labelledby="jobs-title">
        <div className="wrap jobs-grid">
          <div className="jobs-intro">
            <p className="label">Common jobs</p>
            <h2 id="jobs-title"><Kinetic text="What most jobs start at." /></h2>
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

      <section className="sec sec--tight" aria-labelledby="pfaq-title">
        <div className="wrap faq-grid">
          <div className="faq-intro">
            <p className="label">Pricing FAQ</p>
            <h2 id="pfaq-title"><Kinetic text="Money questions, straight answers." /></h2>
          </div>
          <Faq items={pricingFaq} />
        </div>
      </section>

      <section className="sec sec--tight" aria-labelledby="legal-title">
        <div className="wrap">
          <div className="legal-note">
            <h2 id="legal-title" className="label">The small print, in plain words</h2>
            <ul>
              <li>ProFlow Plumbing is licensed (Licence <Ph after=")">{business.licence}</Ph> and insured (<Ph after=").">{business.insurance}</Ph></li>
              <li>Prices shown are starting rates for standard residential jobs. Your final price is agreed in writing before any work begins.</li>
              <li>Emergency visits outside normal hours may carry an after-hours fee of <Ph after=",">{business.afterHoursFee}</Ph> told to you before dispatch.</li>
              <li>Workmanship guarantee: <Ph after=".">{business.guarantee}</Ph></li>
            </ul>
          </div>
        </div>
      </section>
      <ClosingCta />
    </>
  );
}
