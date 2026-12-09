/**
 * One review row: name + job on the left, the quote on the right.
 * SAMPLE reviews (from the capstone brief) until ProFlow supplies real ones, used with the customer's permission.
 */
export function Review({ quote, name, job, area }: { quote: string; name: string; job: string; area?: string }) {
  return (
    <figure className="rev">
      <blockquote>
        <p>{quote}</p>
      </blockquote>
      <figcaption>
        <span>{name}</span>
        <span className="label">{job}</span>
        {area && <span className="rev-area">{area}</span>}
      </figcaption>
    </figure>
  );
}
