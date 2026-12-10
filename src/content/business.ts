/**
 * ALL business facts live in this one file.
 * SAMPLE DATA: these values come from the capstone brief (docs/shared-content.md) plus typical US figures
 * for a residential plumber (after-hours fee, arrival time). Swap in ProFlow's real details before launch.
 * Replace a token with the real value (e.g. phone: '(555) 000-0000') and the whole site updates:
 * call links become tel: links and the JSON-LD gains the field automatically.
 * A value counts as a placeholder while it is wrapped in square brackets.
 */
export const SITE_URL = 'https://www.proflowplumbing.example'; // replace with the live domain

export const business = {
  name: 'ProFlow Plumbing',
  phone: '(555) 210-4477',
  email: 'book@proflowplumbing.com',
  serviceArea: 'Greater Springfield',
  /** Opening hours for booked visits. */
  hours: 'Mon–Sat, 7am–7pm',
  /** The same booked-visit hours as numbers, for the footer's day line: days are 0 = Sunday … 6 = Saturday, hours in 24h. */
  visitWindow: { days: [1, 2, 3, 4, 5, 6], open: 7, close: 19 },
  /** Hours the emergency line is answered. Only write "24/7" here if it is true. */
  emergencyHours: '24/7',
  licence: '#PL-48217',
  insurance: '$2M liability',
  guarantee: '1 year on every repair',
  responseTime: '60–90 min',
  /** Year ProFlow started trading. */
  year: '2012',
  /** After-hours fee, always told to the customer before dispatch. */
  afterHoursFee: '$125',
  /** Whether the service-call fee is waived when the customer goes ahead with the repair. */
  serviceCallWaiver: 'yes',
  /** Exact Home Care Plan list, price and repair discount. */
  homeCareTerms: 'yearly check, heater flush, priority booking, 15% off repairs, no call-out fee',
  prices: {
    serviceCall: '$89',
    drainClear: '$149',
    homeCarePlan: '$24',
  },
} as const;

export const isToken = (value: string): boolean => /^\[.*\]$/.test(value.trim());

/** A tel: link only once a real number exists. Until then, call links go to /contact. */
export const telHref = (): string | null =>
  isToken(business.phone) ? null : `tel:${business.phone.replace(/[^+\d]/g, '')}`;

/** JSON-LD Plumber: name, logo and url. Other fields join automatically once they hold real values. */
export function jsonLd(): Record<string, unknown> {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Plumber',
    name: business.name,
    logo: `${SITE_URL}/brand/proflow-mark.png`,
    url: `${SITE_URL}/`,
  };
  if (!isToken(business.phone)) data.telephone = business.phone;
  if (!isToken(business.email)) data.email = business.email;
  if (!isToken(business.serviceArea)) data.areaServed = business.serviceArea;
  return data;
}
