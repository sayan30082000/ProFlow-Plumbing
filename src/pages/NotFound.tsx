import { Link } from 'react-router-dom';
import { services } from '../content/services';
import { BookButton } from '../components/Button';
import { CallLink } from '../components/CallLink';
import { Seo } from '../components/Seo';
import { ValvePoster } from '../components/ValvePoster';
import { Kinetic } from '../components/Kinetic';

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="This page doesn’t exist. Try the services, pricing or booking pages." path="/404" noindex />
      <section className="sec page-top nf" aria-labelledby="page-title">
        <div className="wrap nf-in">
          <div className="nf-valve" aria-hidden="true">
            <ValvePoster embers={false} />
          </div>
          <div className="nf-copy">
            <p className="label">Error 404: dead line</p>
            <h1 id="page-title"><Kinetic text="Nobody’s at this address." /></h1>
            <p className="lede">
              We checked under the sink, behind the boiler and in the van. This page isn’t here. It may have moved, or the link has a typo.
            </p>
            <div className="cta-stack">
              <BookButton />
              <CallLink />
            </div>
            <nav className="nf-links" aria-label="Try one of these">
              <p className="label">Try one of these</p>
              <ul>
                <li><Link to="/">Home</Link></li>
                {services.slice(0, 3).map((s) => (
                  <li key={s.slug}><Link to={`/services#${s.slug}`}>{s.name}</Link></li>
                ))}
                <li><Link to="/pricing">Pricing</Link></li>
              </ul>
            </nav>
          </div>
        </div>
      </section>
    </>
  );
}
