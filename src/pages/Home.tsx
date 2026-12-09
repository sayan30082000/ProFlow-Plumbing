import { Link } from 'react-router-dom';
import { business } from '../content/business';
import { homeFaq } from '../content/faq';
import { services } from '../content/services';
import { CallLink } from '../components/CallLink';
import { ClosingCta } from '../components/ClosingCta';
import { DispatchMap } from '../components/DispatchMap';
import { Faq } from '../components/Faq';
import { ServiceIcon } from '../components/Icons';
import { Led } from '../components/Led';
import { Ph } from '../components/Ph';
import { Photo } from '../components/Photo';
import { PricingCards } from '../components/PricingCard';
import { ReviewSlot } from '../components/ReviewSlot';
import { SectionHeading } from '../components/SectionHeading';
import { Seo } from '../components/Seo';
import { ValveHero } from '../components/ValveHero';

export default function Home() {
  const [sos, ...rest] = services;
  return (
    <>
      <Seo
        title="Emergency plumbers: burst pipes, drains, leaks, hot water"
        description="Burst pipe at 2am? ProFlow Plumbing answers the emergency line and agrees the price in writing before any work. Drains, leaks, water heaters, repiping and fixtures."
        path="/"
      />
      <ValveHero />

      <section className="sec" aria-labelledby="services-title">
        <div className="wrap">
          <SectionHeading
            id="services-title"
            label="Services"
            title="Emergencies first. Everything else, done properly."
            aside={<p>Six services from the same licensed team, each with a written price before work starts.</p>}
          />
          <ul className="svc">
            <li className="card card--sos">
              <Photo photo={sos.photo} sizes="(max-width: 767px) 100vw, 66vw" widths={[640, 1000, 1400]} className="card-photo" position="50% 30%" />
              <p className="sos-tag label label--led"><Led live />Day or night</p>
              <ServiceIcon name={sos.icon} />
              <h3><Link className="card-link" to={`/services#${sos.slug}`}>{sos.name}</Link></h3>
              <p>{sos.short}</p>
              <CallLink className="card-call" />
            </li>
            {rest.map((s) => (
              <li className="card" key={s.slug}>
                <ServiceIcon name={s.icon} />
                <h3><Link className="card-link" to={`/services#${s.slug}`}>{s.name}</Link></h3>
                <p>{s.short}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec how" aria-labelledby="how-title">
        <div className="wrap">
          <SectionHeading
            id="how-title"
            label="How a call-out works"
            title="Three steps, whatever the hour."
            aside={<p>Licence <Ph after=".">{business.licence}</Ph> Workmanship guarantee: <Ph after=".">{business.guarantee}</Ph></p>}
          />
          <DispatchMap />
        </div>
      </section>

      <section className="sec" aria-labelledby="pricing-title">
        <div className="wrap">
          <SectionHeading
            id="pricing-title"
            label="Pricing"
            title="Know the starting price before we knock."
            aside={<p>Starting rates for standard residential jobs. Your final price is agreed in writing on-site. <Link className="text-link" to="/pricing">Full pricing</Link></p>}
          />
          <PricingCards />
          <p className="fine">
            Emergency visits outside normal hours may carry an after-hours fee of <Ph after=",">{business.afterHoursFee}</Ph> which we always tell you before dispatch.
          </p>
        </div>
      </section>

      <section className="sec" aria-labelledby="reviews-title">
        <div className="wrap rev-grid">
          <div className="rev-intro">
            <p className="label">Reviews</p>
            <h2 id="reviews-title">After the water’s off.</h2>
            <p>What customers say after the job is done. These rows fill with real reviews, with permission, as they come in.</p>
          </div>
          <div className="rev-list">
            <ReviewSlot job="Water heater" />
            <ReviewSlot job="Leak detection" />
            <ReviewSlot job="Drain cleaning" />
          </div>
        </div>
      </section>

      <section className="sec sec--tight" aria-labelledby="faq-title">
        <div className="wrap faq-grid">
          <div className="faq-intro">
            <p className="label">FAQ</p>
            <h2 id="faq-title">Quick answers.</h2>
            <p>Pricing questions have their own page. <Link className="text-link" to="/pricing">Pricing FAQ</Link></p>
          </div>
          <Faq items={homeFaq} />
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
