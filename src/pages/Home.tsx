import { Link } from 'react-router-dom';
import { business } from '../content/business';
import { homeFaq } from '../content/faq';
import { serviceFrom } from '../content/prices';
import { services } from '../content/services';
import { CallLink } from '../components/CallLink';
import { ClosingCta } from '../components/ClosingCta';
import { DispatchMap } from '../components/DispatchMap';
import { Faq } from '../components/Faq';
import { ScrollStage } from '../components/ScrollStage';
import { ServiceIcon } from '../components/Icons';
import { Led } from '../components/Led';
import { Ph } from '../components/Ph';
import { Photo } from '../components/Photo';
import { PricingCards } from '../components/PricingCard';
import { Review } from '../components/ReviewSlot';
import { SectionHeading } from '../components/SectionHeading';
import { Seo } from '../components/Seo';
import { ValveHero } from '../components/ValveHero';
import { Kinetic } from '../components/Kinetic';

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
              <p className="svc-meta"><span>{serviceFrom[sos.slug].from}</span><span>{serviceFrom[sos.slug].time}</span></p>
              <CallLink className="card-call" />
            </li>
            {rest.map((s) => (
              <li className="card card--photo" key={s.slug}>
                <Photo photo={s.photo} sizes="(max-width: 767px) 100vw, (max-width: 1179px) 33vw, 22vw" widths={[480, 800]} className="card-photo" decorative />
                <span className="card-go" aria-hidden="true">
                  <svg viewBox="0 0 20 20" focusable="false"><path d="M5 10h10M11 5l5 5-5 5" /></svg>
                </span>
                <ServiceIcon name={s.icon} />
                <h3><Link className="card-link" to={`/services#${s.slug}`}>{s.name}</Link></h3>
                <p>{s.short}</p>
                <p className="svc-meta"><span>{serviceFrom[s.slug].from}</span><span>{serviceFrom[s.slug].time}</span></p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec how" aria-labelledby="how-title">
        {/* on roomy screens the stage sticks while the section scrolls past, so map, pulse and steps stay in view together */}
        <div className="how-stage">
        <div className="wrap">
          <SectionHeading
            id="how-title"
            label="How a call-out works"
            title="Three steps, whatever the hour."
            aside={<p>Licence <Ph after=".">{business.licence}</Ph> Workmanship guarantee: <Ph after=".">{business.guarantee}</Ph></p>}
          />
          <DispatchMap />
        </div>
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
            <h2 id="reviews-title"><Kinetic text="After the water’s off." /></h2>
            <p>What customers told us once the job was done and the water was running again.</p>
            <p className="rev-note">Sample reviews for the design demo.</p>
          </div>
          <div className="rev-list">
            <Review name="Maria G." job="Water heater" area="Sunday call-out" quote="Water heater died on a Sunday. They had hot water back on by the afternoon and told me the price before touching anything." />
            <Review name="Daniel R." job="Leak detection" area="Slab leak" quote="Found a leak under the slab two other companies missed. Clean, quick, and no surprise charges." />
            <Review name="Priya S." job="Drain cleaning" area="Booked online" quote="Booked online at 8am, plumber was here by 11. The kitchen drain hasn’t been this fast in years." />
          </div>
        </div>
      </section>

      <ScrollStage labelledBy="faq-title" intro=".faq-intro" items=".faq-list details">
        <div className="wrap faq-grid">
          <div className="faq-intro">
            <p className="label">FAQ</p>
            <h2 id="faq-title"><Kinetic text="Quick answers." /></h2>
            <p>Pricing questions have their own page. <Link className="text-link" to="/pricing">Pricing FAQ</Link></p>
          </div>
          <Faq items={homeFaq} />
        </div>
      </ScrollStage>

      <ClosingCta />
    </>
  );
}
