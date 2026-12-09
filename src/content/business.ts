/**
 * ALL business facts live in this one file. Every value is a placeholder token until ProFlow supplies the real detail.
 * Replace a token with the real value (e.g. phone: '(555) 000-0000') and the whole site updates:
 * call links become tel: links and the JSON-LD gains the field automatically.
 * A value counts as a placeholder while it is wrapped in square brackets.
 */
export const SITE_URL = 'https://www.proflowplumbing.example'; // replace with the live domain

export const business = {
  name: 'ProFlow Plumbing',
  phone: '[Phone]',
  email: '[Email]',
  serviceArea: '[Service area]',
  /** Opening hours for booked visits. */
  hours: '[Hours]',
  /** Hours the emergency line is answered. Only write "24/7" here if it is true. */
  emergencyHours: '[Hours]',
  licence: '[Licence no.]',
  insurance: '[Insurance]',
  guarantee: '[Guarantee]',
  responseTime: '[Response time]',
  /** Year ProFlow started trading. */
  year: '[Year]',
  /** After-hours fee, always told to the customer before dispatch. */
  afterHoursFee: '[to confirm]',
  /** Whether the service-call fee is waived when the customer goes ahead with the repair. */
  serviceCallWaiver: '[to confirm]',
  /** Exact Home Care Plan list, price and repair discount. */
  homeCareTerms: '[to confirm]',
  prices: {
    serviceCall: '[Price]',
    drainClear: '[Price]',
    homeCarePlan: '[Price]',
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
