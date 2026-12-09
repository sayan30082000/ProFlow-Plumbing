/**
 * An empty review slot, laid out like the approved review rows (name + job on the left, quote on the right).
 * Swap in a real customer review, with permission, when one exists. Never write sample reviews here.
 */
export function ReviewSlot({ job }: { job: string }) {
  return (
    <figure className="rev rev--slot">
      <blockquote>
        <p>A real customer review goes here.</p>
      </blockquote>
      <figcaption>
        <span>Customer name</span>
        <span className="label">{job}</span>
      </figcaption>
    </figure>
  );
}
