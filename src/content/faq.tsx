import { Link } from 'react-router-dom';
import type { QA } from '../components/Faq';
import { Ph } from '../components/Ph';
import { business } from './business';

export const homeFaq: QA[] = [
  {
    q: 'Do you charge for quotes?',
    a: <p>The service call is <Ph>{business.prices.serviceCall}</Ph> and covers the visit and diagnosis. It’s waived if you go ahead with the repair.</p>,
  },
  {
    q: 'How fast can you come?',
    a: <p>Emergencies: a plumber with you in about <Ph after=".">{business.responseTime}</Ph> Booked visits: same day if you book before noon. The emergency line is answered <Ph after=".">{business.emergencyHours}</Ph> When you call we tell you honestly when to expect someone.</p>,
  },
  {
    q: 'Are you licensed?',
    a: <p>Yes. Licence <Ph after=",">{business.licence}</Ph> insurance <Ph after=".">{business.insurance}</Ph> Ask your plumber and they will show you.</p>,
  },
  {
    q: 'Do you guarantee your work?',
    a: <p>Our workmanship guarantee: <Ph after=".">{business.guarantee}</Ph> The terms are written on your job sheet.</p>,
  },
];

export const pricingFaq: QA[] = [
  {
    q: 'Is the price fixed before you start?',
    a: <p>Yes. Your plumber looks at the job first, then agrees the final price with you in writing. No work starts until you have said yes.</p>,
  },
  {
    q: 'What if the job turns out bigger than expected?',
    a: <p>We stop and tell you. Anything extra is priced and agreed in writing before we carry on, or we leave it safe and you decide later.</p>,
  },
  {
    q: 'Is there an after-hours fee?',
    a: <p>Emergency visits outside normal hours may carry an after-hours fee of <Ph after=".">{business.afterHoursFee}</Ph> We tell you on the phone, before anyone is sent.</p>,
  },
  {
    q: 'What does the Home Care Plan cover?',
    a: <p>A yearly check of the whole system and a water-heater flush, with priority booking. Plus 15% off repairs and no call-out fee, for <Ph>{business.prices.homeCarePlan}</Ph> a month. Cancel any time.</p>,
  },
];

export const contactFaq: QA[] = [
  {
    q: 'Water is coming through right now. What do I do?',
    a: <p>Turn off the water at the main stop valve, usually under the kitchen sink or where the supply comes into the house. Then call the emergency line rather than using the form. Details on the <Link to="/services#emergency-repairs">emergency repairs</Link> page.</p>,
  },
  {
    q: 'Which areas do you cover?',
    a: <p><Ph after=".">{business.serviceArea}</Ph> If you are just outside it, ask anyway.</p>,
  },
  {
    q: 'What happens after I send the form?',
    a: <p>We call you back to confirm the time and ask anything we need to know. Nothing is booked or charged until you have spoken to us.</p>,
  },
];
