import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { business } from '../content/business';
import { contactFaq } from '../content/faq';
import { services, serviceBySlug } from '../content/services';
import { two, useNow } from '../lib/clock';
import { CallLink } from '../components/CallLink';
import { Faq } from '../components/Faq';
import { Field, ErrIcon } from '../components/Field';
import { Led } from '../components/Led';
import { Ph } from '../components/Ph';
import { Seo } from '../components/Seo';
import { Kinetic } from '../components/Kinetic';

type Values = {
  name: string;
  phone: string;
  email: string;
  area: string;
  problem: string;
  urgency: string;
  time: string;
  details: string;
};
type Errors = Partial<Record<keyof Values, string>>;

const URGENCY = [
  { v: 'emergency', label: 'Emergency now', note: 'Water running, no water, or something unsafe' },
  { v: 'soon', label: 'Soon', note: 'In the next day or two' },
  { v: 'flexible', label: 'Flexible', note: 'Whenever suits you' },
];

const TIMES = ['As soon as possible', 'Morning', 'Afternoon', 'Evening'];

/** Field order, so the first error in reading order gets focus. */
const ORDER: (keyof Values)[] = ['name', 'phone', 'email', 'area', 'problem', 'urgency', 'time', 'details'];

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = 'Enter your name, so the plumber knows who to ask for.';
  if (v.phone.replace(/\D/g, '').length < 7) e.phone = 'Enter a phone number we can call you back on, with at least 7 digits.';
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'This email looks incomplete. Check it, or leave the field empty.';
  if (!v.area.trim()) e.area = 'Enter your postcode or area, so we know where to send someone.';
  if (!v.problem) e.problem = 'Choose the problem closest to yours, or “Something else”.';
  if (!v.urgency) e.urgency = 'Choose how urgent it is.';
  if (!v.time) e.time = 'Choose a time that suits you.';
  if (v.details.length > 600) e.details = `Keep it under 600 characters (now ${v.details.length}). The plumber will ask the rest.`;
  return e;
}

export default function Contact() {
  const [params] = useSearchParams();
  const pre = serviceBySlug(params.get('problem'));
  const [v, setV] = useState<Values>({
    name: '', phone: '', email: '', area: '', problem: pre?.slug ?? '', urgency: pre?.slug === 'emergency-repairs' ? 'emergency' : '', time: '', details: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState<Values | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const now = useNow();
  const [opened] = useState(() => new Date());

  // follow later ?problem= changes (e.g. "Book this" links while already on the page)
  useEffect(() => {
    if (pre) setV((x) => ({ ...x, problem: pre.slug }));
  }, [pre]);

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  const set = (k: keyof Values) => (val: string) => {
    const next = { ...v, [k]: val };
    setV(next);
    // once they've tried to send, errors clear as fields are fixed
    if (tried) setErrors(validate(next));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    const errs = validate(v);
    setErrors(errs);
    const first = ORDER.find((k) => errs[k]);
    if (first) {
      const el = formRef.current?.querySelector<HTMLElement>(first === 'urgency' ? 'input[name="urgency"]' : `#f-${first}`);
      el?.focus();
      return;
    }
    // Preview only: no network request is made.
    setSent(v);
  };

  const reset = () => {
    setSent(null);
    setTried(false);
    setErrors({});
    setV({ name: '', phone: '', email: '', area: '', problem: '', urgency: '', time: '', details: '' });
  };

  const errCount = Object.keys(errors).length;

  return (
    <>
      <Seo
        title="Book a plumber"
        description="Book a ProFlow plumber online, or call the emergency line. Tell us the problem, how urgent it is and when suits you."
        path="/contact"
      />
      <section className="sec page-top" aria-labelledby="page-title">
        <div className="wrap contact">
          <div className="contact-main">
            <div className="contact-head">
              <p className="label">Contact</p>
              <h1 id="page-title"><Kinetic text="Book a plumber." /></h1>
              <p className="lede">
                Fill in the ticket and we call you back to confirm. If water is coming through right now, call instead: <CallLink />
              </p>
            </div>

            <div className="console">
              <div className="console-bar">
                <span><Led live />Dispatch ticket</span>
                <span className="console-time">
                  Opened {two(opened.getHours())}:{two(opened.getMinutes())}
                  <span className="sep" aria-hidden="true" />
                  Now {two(now.getHours())}:{two(now.getMinutes())}
                </span>
              </div>

              {sent ? (
                <div className="sent" role="status">
                  <h2 ref={doneRef} tabIndex={-1}>Preview only — this form isn’t connected yet</h2>
                  <p>Nothing was sent. When the form is connected, this ticket goes to the ProFlow team and someone calls you back.</p>
                  <dl className="ticket">
                    <div><dt>Name</dt><dd>{sent.name}</dd></div>
                    <div><dt>Phone</dt><dd>{sent.phone}</dd></div>
                    {sent.email && <div><dt>Email</dt><dd>{sent.email}</dd></div>}
                    <div><dt>Area</dt><dd>{sent.area}</dd></div>
                    <div><dt>Problem</dt><dd>{serviceBySlug(sent.problem)?.name ?? 'Something else'}</dd></div>
                    <div><dt>Urgency</dt><dd>{URGENCY.find((u) => u.v === sent.urgency)?.label}</dd></div>
                    <div><dt>Preferred time</dt><dd>{sent.time}</dd></div>
                    {sent.details && <div><dt>Details</dt><dd>{sent.details}</dd></div>}
                  </dl>
                  <button type="button" className="text-link text-link--strong as-link" onClick={reset}>Start a new ticket</button>
                </div>
              ) : (
                <form ref={formRef} className="form" noValidate onSubmit={onSubmit} aria-describedby="form-note">
                  {tried && errCount > 0 && (
                    <p className="form-errors" role="alert">
                      {errCount === 1 ? 'One thing needs fixing' : `${errCount} things need fixing`} before this can be sent.
                    </p>
                  )}
                  <div className="grid-2">
                    <Field id="f-name" label="Your name" error={errors.name}>
                      {(a) => <input {...a} name="name" autoComplete="name" value={v.name} onChange={(e) => set('name')(e.target.value)} />}
                    </Field>
                    <Field id="f-phone" label="Phone" error={errors.phone}>
                      {(a) => <input {...a} name="phone" type="tel" inputMode="tel" autoComplete="tel" value={v.phone} onChange={(e) => set('phone')(e.target.value)} />}
                    </Field>
                    <Field id="f-email" label="Email" optional error={errors.email}>
                      {(a) => <input {...a} name="email" type="email" autoComplete="email" value={v.email} onChange={(e) => set('email')(e.target.value)} />}
                    </Field>
                    <Field id="f-area" label="Postcode or area" error={errors.area}>
                      {(a) => <input {...a} name="area" autoComplete="postal-code" value={v.area} onChange={(e) => set('area')(e.target.value)} />}
                    </Field>
                  </div>

                  <div className="grid-2">
                    <Field id="f-problem" label="What’s the problem?" error={errors.problem}>
                      {(a) => (
                        <div className="select">
                          <select {...a} name="problem" value={v.problem} onChange={(e) => set('problem')(e.target.value)}>
                            <option value="">Choose one</option>
                            {services.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
                            <option value="other">Something else</option>
                          </select>
                        </div>
                      )}
                    </Field>
                    <Field id="f-time" label="Preferred time" error={errors.time}>
                      {(a) => (
                        <div className="select">
                          <select {...a} name="time" value={v.time} onChange={(e) => set('time')(e.target.value)}>
                            <option value="">Choose a time</option>
                            {TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </div>
                      )}
                    </Field>
                  </div>

                  <fieldset className={`field urgency${errors.urgency ? ' has-error' : ''}`} aria-describedby={errors.urgency ? 'f-urgency-err' : undefined}>
                    <legend>How urgent is it?</legend>
                    <div className="switches">
                      {URGENCY.map((u) => (
                        <label key={u.v} className={`switch${v.urgency === u.v ? ' is-on' : ''}`}>
                          <input
                            type="radio"
                            name="urgency"
                            value={u.v}
                            checked={v.urgency === u.v}
                            aria-invalid={!!errors.urgency}
                            onChange={() => set('urgency')(u.v)}
                          />
                          <span className="switch-led" aria-hidden="true" />
                          <span className="switch-t">{u.label}</span>
                          <span className="switch-n">{u.note}</span>
                        </label>
                      ))}
                    </div>
                    {errors.urgency && <p className="err" id="f-urgency-err"><ErrIcon />{errors.urgency}</p>}
                  </fieldset>

                  {v.urgency === 'emergency' && (
                    <p className="callout">
                      <Led live />
                      <span>
                        For water coming through right now, calling is faster than this form: <CallLink />. Emergency line: <Ph after=".">{business.emergencyHours}</Ph>
                      </span>
                    </p>
                  )}

                  <Field id="f-details" label="What’s happening?" optional hint="A sentence or two is plenty: where it is, what you can see or hear." error={errors.details}>
                    {(a) => <textarea {...a} name="details" rows={4} value={v.details} onChange={(e) => set('details')(e.target.value)} />}
                  </Field>

                  <div className="form-foot">
                    <button className="btn" type="submit"><span>Book a Plumber</span></button>
                    <p id="form-note">Preview: this form is not connected yet, so nothing is sent.</p>
                  </div>
                </form>
              )}
            </div>
          </div>

          <aside className="contact-side" aria-label="Other ways to reach us">
            <div className="side-block">
              <h2 className="label">Call</h2>
              <CallLink big />
              <p>Emergency line: <Ph>{business.emergencyHours}</Ph></p>
              <p>Booked visits: <Ph>{business.hours}</Ph></p>
              <p>Email: <Ph>{business.email}</Ph></p>
            </div>
            <div className="side-block side-block--map">
              <h2 className="label">Where we work</h2>
              <div className="map-ph" role="img" aria-label={`Map placeholder for the service area: ${business.serviceArea}`}>
                <svg viewBox="0 0 320 200" aria-hidden="true" focusable="false">
                  <g className="map-grid">
                    {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="200" />)}
                    {Array.from({ length: 6 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 40} x2="320" y2={i * 40} />)}
                  </g>
                  <path className="map-road" d="M-10 150 C60 120 90 160 150 110 S250 60 330 80" />
                  <path className="map-road" d="M90 -10 C100 60 130 90 120 210" />
                  <circle className="map-area" cx="160" cy="100" r="70" />
                  <circle className="map-pin" cx="160" cy="100" r="5" />
                </svg>
                <p><Ph>{business.serviceArea}</Ph><span>Map goes here</span></p>
              </div>
            </div>
            <div className="side-block">
              <h2 className="label">Before you book</h2>
              <Faq items={contactFaq} />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
