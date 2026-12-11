import { business } from '../content/business';
import { photos } from '../content/photos';
import { ClosingCta } from '../components/ClosingCta';
import { Led } from '../components/Led';
import { Ph } from '../components/Ph';
import { Photo } from '../components/Photo';
import { Review } from '../components/ReviewSlot';
import { SectionHeading } from '../components/SectionHeading';
import { Seo } from '../components/Seo';
import { Kinetic } from '../components/Kinetic';
import { FLOW_SETS, useFlowStrip } from '../lib/galleryFlow';
import { useRef } from 'react';
import { ScrollStage } from '../components/ScrollStage';

const STRIP = [photos.sinkBlue3, photos.gloves, photos.redValve, photos.wrenches];

const VISIT = [
  { t: 'You ring or book', d: 'Tell us what you can see. If water is still running, we talk you through shutting it off first.' },
  { t: 'We arrive and look', d: 'Your plumber finds the cause before talking about the fix. You can watch, ask, or put the kettle on.' },
  { t: 'Price in writing', d: 'You get the price on paper before any work starts. If you want to think about it, that’s fine.' },
  { t: 'Fixed, tested, tidied', d: 'We fix it, test it under pressure, show you what was done and leave the space as we found it.' },
];

export default function About() {
  const flowRef = useRef<HTMLDivElement>(null);
  useFlowStrip(flowRef);
  return (
    <>
      <Seo
        title="About: how ProFlow Plumbing works"
        description="Who ProFlow Plumbing is and how a visit works: find the cause, agree the price in writing, fix it, test it, tidy up."
        path="/about"
      />
      <section className="sec page-top" aria-labelledby="page-title">
        <div className="wrap about-top">
          <div className="about-copy">
            <p className="label">About</p>
            <h1 id="page-title"><Kinetic text="Plumbers who pick up the phone." /></h1>
            <p className="lede">
              ProFlow Plumbing fixes the things that stop a house working: burst pipes, blocked drains, hidden leaks, cold showers.
              We would rather tell you a part costs less than a new unit than sell you the unit.
            </p>
            <p>
              We work the way we would want a tradesperson to work in our own homes. Turn up when we say. Find the actual cause.
              Agree the price before the work. Leave it clean. If it can wait until morning without harm, we will tell you that too.
            </p>
          </div>
          <dl className="facts" aria-label="Business details">
            <div><dt>Licence</dt><dd><Ph>{business.licence}</Ph></dd></div>
            <div><dt>Insurance</dt><dd><Ph>{business.insurance}</Ph></dd></div>
            <div><dt>Guarantee</dt><dd><Ph>{business.guarantee}</Ph></dd></div>
            <div><dt>Service area</dt><dd><Ph>{business.serviceArea}</Ph></dd></div>
            <div><dt>Emergency line</dt><dd><Ph>{business.emergencyHours}</Ph></dd></div>
            <div><dt>Working since</dt><dd><Ph>{business.year}</Ph></dd></div>
          </dl>
        </div>
      </section>

      <ScrollStage labelledBy="visit-title" className="band" intro=".sec-head" items=".visit > li">
        <div className="wrap">
          <SectionHeading id="visit-title" label="How a visit works" title="Four things happen. In this order." />
          <ol className="visit">
            {VISIT.map((v, i) => (
              <li key={v.t}>
                <span className="visit-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{v.t}</h3>
                <p>{v.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </ScrollStage>

      <section className="sec" aria-labelledby="gallery-title">
        <div className="wrap">
          <SectionHeading
            id="gallery-title"
            label="On the job"
            title="Under sinks, behind walls."
            aside={<p>Placeholder photos for now. These are swapped for ProFlow’s own job photos.</p>}
          />
        </div>
        {/* full width: the strip flows left to right on its own and faster while you scroll */}
        <div className="flow" ref={flowRef}>
          <div className="flow-track">
            {Array.from({ length: FLOW_SETS }, (_, set) =>
              STRIP.map((ph, i) => (
                <div className="flow-card" key={`${set}-${i}`} aria-hidden={set > 0 || undefined}>
                  <Photo photo={ph} sizes="(max-width: 767px) 80vw, 40vw" widths={[480, 800, 1200]} decorative={set > 0} />
                </div>
              )),
            )}
          </div>
        </div>
      </section>

      <section className="sec sec--tight" aria-labelledby="reviews-title">
        <div className="wrap rev-grid">
          <div className="rev-intro">
            <p className="label label--led"><Led />Reviews</p>
            <h2 id="reviews-title"><Kinetic text="In customers’ words." /></h2>
            <p>Three more from the job sheets: a midnight burst, an old house, a new kitchen.</p>
            <p className="rev-note">Sample reviews for the design demo.</p>
          </div>
          <div className="rev-list">
            <Review name="Tom H." job="Emergency repair" area="12:40am" quote="Pipe split in the laundry just after midnight. They talked me through the shut-off on the phone and had someone at the door within the hour." />
            <Review name="Angela M." job="Pipe repair" area="1960s house" quote="We were quoted for a full repipe elsewhere. ProFlow replaced the two bad runs instead, showed us the old pipe, and saved us thousands." />
            <Review name="Kevin L." job="Fixtures" area="Kitchen refit" quote="Tap, disposal and dishwasher fitted in one visit. Everything leak-tested, and the cabinet under the sink was cleaner than before." />
          </div>
        </div>
      </section>
      <ClosingCta />
    </>
  );
}
