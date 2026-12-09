import { business } from '../content/business';
import { BookButton } from './Button';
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
    items: ['Plumber visit and diagnosis', 'Written price before any work starts', 'Fee waived if you go ahead with the repair'],
  },
  {
    id: 'drain-clear',
    name: 'Drain Clear',
    price: business.prices.drainClear,
    flag: 'Blocked drain? Start here',
    items: ['One drain cleared: sink, bath or toilet', 'Camera check of the line', '“Stays clear” guarantee period'],
    problem: 'drain-cleaning',
  },
  {
    id: 'home-care',
    name: 'Home Care Plan',
    price: business.prices.homeCarePlan,
    per: 'a month',
    items: ['Yearly whole-home plumbing check', 'Water-heater flush each year', 'Priority booking', 'Discount on repairs'],
  },
];

/** Rows line up across cards with CSS subgrid: top, price, list, button. */
export function PricingCard({ plan, highlight = false, headingLevel = 3 }: { plan: Plan; highlight?: boolean; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const hid = `plan-${plan.id}`;
  return (
    <article className={`plan${highlight ? ' plan--hl' : ''}`} aria-labelledby={hid}>
      <div className="plan-top">
        {plan.flag && <span className="flag">{plan.flag}</span>}
        <H id={hid}>{plan.name}</H>
      </div>
      <p className="price">
        <Ph>{plan.price}</Ph>
        {plan.per && <span className="per">{plan.per}</span>}
      </p>
      <ul>
        {plan.items.map((it) => (
          <li key={it}>
            <Check />
            <span>
              {it}<em className="tbc">to confirm</em>
            </span>
          </li>
        ))}
      </ul>
      <BookButton problem={plan.problem} />
    </article>
  );
}

export function PricingCards({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  return (
    <div className="plans">
      {plans.map((p, i) => (
        <PricingCard key={p.id} plan={p} highlight={i === 1} headingLevel={headingLevel} />
      ))}
    </div>
  );
}
