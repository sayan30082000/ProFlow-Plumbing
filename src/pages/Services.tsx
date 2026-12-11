import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { services } from '../content/services';
import { ClosingCta } from '../components/ClosingCta';
import { Check, ServiceIcon } from '../components/Icons';
import { ZoomThrough } from '../components/ZoomThrough';
import { ReviewStage } from '../components/ReviewStage';
import { RateCard } from '../components/RateCard';
import { SHOWCASE_QUERY, ServiceShowcase } from '../components/ServiceShowcase';
import { useMediaQuery } from '../hooks/useMedia';
import { SectionHeading } from '../components/SectionHeading';
import { Seo } from '../components/Seo';

/**
 * Services as a switchboard: a sticky index of six lines on the left (the light shows which one you are reading),
 * and a job sheet per service on the right: what you notice, how we handle it, and a "Book this" link.
 */
export default function Services() {
  const [current, setCurrent] = useState(services[0].slug);
  // wide screens: the pinned one-at-a-time stage; phones, short screens and reduced motion: the long board
  const wide = useMediaQuery(SHOWCASE_QUERY);
  const [tooTight, setTooTight] = useState(false);
  const onTooTight = useCallback(() => setTooTight(true), []);
  const stage = wide && !tooTight;

  useEffect(() => {
    if (stage) return;
    const els = services.map((s) => document.getElementById(s.slug)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setCurrent(vis[0].target.id);
        else if (els[0] && els[0].getBoundingClientRect().top > window.innerHeight * 0.45) setCurrent(els[0].id);
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [stage]);

  return (
    <>
      <Seo
        title="Services: emergency repairs, drains, leaks, water heaters, pipes, fixtures"
        description="The six jobs ProFlow Plumbing does, in detail: the signs to look for, how we handle each one, and a written price before any work starts."
        path="/services"
      />
      <section className={`sec page-top${stage ? ' page-top--stage' : ''}`} aria-labelledby="page-title">
        <div className="wrap">
          <SectionHeading
            as="h1"
            id="page-title"
            label="Services"
            title="Six lines. One team on the other end."
            aside={<p>What you might be seeing, what we do about it, and how to book. Every job gets a written price before work starts.</p>}
          />

          {!stage && (
          <div className="board">
            <nav className="board-index" aria-label="Services on this page">
              <ul>
                {services.map((s) => (
                  <li key={s.slug}>
                    <a href={`#${s.slug}`} aria-current={current === s.slug ? 'true' : undefined}>
                      <span className={`led${current === s.slug ? ' led--on' : ' led--off'}`} aria-hidden="true" />
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="board-sheets">
              {services.map((s, i) => (
                <article className={`sheet${i === 0 ? ' sheet--sos' : ''}`} id={s.slug} key={s.slug} aria-labelledby={`${s.slug}-t`}>
                  <header className="sheet-head">
                    <ServiceIcon name={s.icon} />
                    <div>
                      {i === 0 && <p className="label">Day or night</p>}
                      <h2 id={`${s.slug}-t`}>{s.name}</h2>
                      <p className="sheet-short">{s.short}</p>
                    </div>
                  </header>
                  <div className="sheet-photo">
                    <ZoomThrough photos={[s.photo, ...s.more]} sizes="(max-width: 1023px) 100vw, 60vw" widths={[640, 1000, 1400]} eager={i === 0} />
                  </div>
                  <div className="sheet-cols">
                    <div>
                      <h3 className="label">Typical signs</h3>
                      <ul className="signs">
                        {s.signs.map((t) => (
                          <li key={t}><Check /><span>{t}</span></li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="label">How we handle it</h3>
                      <div className="approach">
                        {s.approach.map((t) => <p key={t}>{t}</p>)}
                      </div>
                    </div>
                  </div>
                  {s.meanwhile && (
                    <div className="meanwhile">
                      <h3 className="label">While you wait</h3>
                      <p>{s.meanwhile}</p>
                    </div>
                  )}
                  <p className="sheet-act">
                    <Link className="text-link text-link--strong" to={`/contact?problem=${s.slug}`}>
                      Book this: {s.name}
                    </Link>
                  </p>
                </article>
              ))}
            </div>
          </div>
          )}
        </div>
      </section>
      {stage && <ServiceShowcase onTooTight={onTooTight} />}
      <RateCard />
      <ReviewStage />
      <ClosingCta title="Not sure which line it is? Call and describe it." />
    </>
  );
}
