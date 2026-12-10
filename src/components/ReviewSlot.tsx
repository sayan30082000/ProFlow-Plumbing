/**
 * One review card: five stars and the job, the quote under a large quote mark, then the customer's initials,
 * name and where the job was.
 * SAMPLE reviews (from the capstone brief) until ProFlow supplies real ones, used with the customer's permission.
 */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 2)
    .toUpperCase();

function Stars() {
  return (
    <span className="stars" role="img" aria-label="Rated 5 out of 5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" aria-hidden="true" focusable="false" style={{ ['--si' as string]: i }}>
          <path d="M10 1.8l2.47 5.2 5.7.68-4.2 3.9 1.1 5.63L10 14.4l-5.07 2.8 1.1-5.63-4.2-3.9 5.7-.68z" />
        </svg>
      ))}
    </span>
  );
}

export function Review({ quote, name, job, area }: { quote: string; name: string; job: string; area?: string }) {
  return (
    <figure className="rev">
      <div className="rev-top">
        <Stars />
        <span className="label rev-job">{job}</span>
      </div>
      <blockquote>
        <p>{quote}</p>
      </blockquote>
      <figcaption>
        <span className="rev-av" aria-hidden="true">{initials(name)}</span>
        <span className="rev-who">
          <span className="rev-name">{name}</span>
          {area && <span className="rev-area">{area}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
