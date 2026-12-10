import { useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { business, isToken } from '../content/business';
import { BookButton } from './Button';
import { CountUp } from './CountUp';
import { Check } from './Icons';
import { Ph } from './Ph';

export interface Plan {
  id: string;
  name: string;
  price: string;
  per?: string;
  flag?: string;
  items: string[];
  problem?: string;
}

/** Kept as plain blocks: the GoHighLevel capstone rebuilds these by hand. */
export const plans: Plan[] = [
  {
    id: 'service-call',
    name: 'Service Call',
    price: business.prices.serviceCall,
    items: ['Plumber visit and full diagnosis', 'Written price before any work starts', 'Fee waived if you go ahead with the repair'],
  },
  {
    id: 'drain-clear',
    name: 'Drain Clear',
    price: business.prices.drainClear,
    flag: 'Most booked',
    items: ['One drain cleared: sink, bath or toilet', 'Camera check of the line', '30-day “stays clear” guarantee'],
    problem: 'drain-cleaning',
  },
  {
    id: 'home-care',
    name: 'Home Care Plan',
    price: business.prices.homeCarePlan,
    per: 'a month',
    items: ['Yearly whole-home plumbing check', 'Water-heater flush every year', 'Priority booking + 15% off repairs', 'No call-out fee'],
  },
];

/**
 * Each plan is a job ticket: a stub with the plan and price, a tear line with punched notches (water runs
 * along it), and the details below. Rows still line up across cards with CSS subgrid: top, price, list, button.
 */
export function PricingCard({ plan, highlight = false, headingLevel = 3, no = 1 }: { plan: Plan; highlight?: boolean; headingLevel?: 2 | 3; no?: number }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const hid = `plan-${plan.id}`;
  return (
    <article className={`plan${highlight ? ' plan--hl' : ''}`} aria-labelledby={hid}>
      <span className="ticket-no" aria-hidden="true"><i />No. {String(no).padStart(3, '0')}</span>
      <div className="plan-top">
        {plan.flag && <span className="flag">{plan.flag}</span>}
        <H id={hid}>{plan.name}</H>
      </div>
      <p className="price">
        {isToken(plan.price) ? <Ph>{plan.price}</Ph> : <CountUp value={plan.price} />}
        {plan.per && <span className="per">{plan.per}</span>}
      </p>
      <ul>
        {plan.items.map((it, k) => (
          <li key={it} style={{ '--li': k } as CSSProperties}>
            <Check />
            <span>{it}</span>
          </li>
        ))}
      </ul>
      <BookButton problem={plan.problem} />
    </article>
  );
}

export function PricingCards({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const ref = useRef<HTMLDivElement>(null);

  // the tear line (and its notches) sits exactly under each card's price, wherever that lands
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const place = () =>
      box.querySelectorAll<HTMLElement>('.plan').forEach((card) => {
        const price = card.querySelector<HTMLElement>('.price');
        if (price) card.style.setProperty('--notch', `${price.offsetTop + price.offsetHeight}px`);
      });
    place();
    const ro = new ResizeObserver(place);
    box.querySelectorAll('.plan').forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, []);

  // mouse only: the ticket tilts toward the pointer
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const card = (e.target as Element).closest<HTMLElement>('.plan');
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
    card.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
  };
  const untilt = (e: PointerEvent<HTMLDivElement>) => {
    const card = (e.target as Element).closest<HTMLElement>('.plan');
    if (!card || card.contains(e.relatedTarget as Node | null)) return;
    card.style.removeProperty('--rx');
    card.style.removeProperty('--ry');
  };

  return (
    <div className="plans" ref={ref} onPointerMove={tilt} onPointerOut={untilt}>
      {plans.map((p, i) => (
        <PricingCard key={p.id} plan={p} highlight={i === 1} headingLevel={headingLevel} no={i + 1} />
      ))}
    </div>
  );
}
