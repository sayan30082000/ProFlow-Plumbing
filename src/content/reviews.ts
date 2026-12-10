import type { IconName } from './services';

export interface ClientReview {
  quote: string;
  name: string;
  job: string;
  /** when or where, in the customer's own framing */
  area: string;
  icon: IconName;
}

/**
 * SAMPLE reviews (capstone demo data, written to match the services). ProFlow swaps these for real customer
 * reviews, used with each customer's permission, before the site goes live. The footer says so on every page.
 */
export const reviews: ClientReview[] = [
  { name: 'Tom H.', job: 'Emergency repair', area: '12:40am', icon: 'emergency', quote: 'Pipe split in the laundry just after midnight. They talked me through the shut-off on the phone and had someone at the door within the hour.' },
  { name: 'Maria G.', job: 'Water heater', area: 'Sunday call-out', icon: 'heater', quote: 'Water heater died on a Sunday. They had hot water back on by the afternoon and told me the price before touching anything.' },
  { name: 'Daniel R.', job: 'Leak detection', area: 'Slab leak', icon: 'leak', quote: 'Found a leak under the slab two other companies missed. Clean, quick, and no surprise charges.' },
  { name: 'Priya S.', job: 'Drain cleaning', area: 'Booked online', icon: 'drain', quote: 'Booked online at 8am, plumber was here by 11. The kitchen drain hasn’t been this fast in years.' },
  { name: 'Angela M.', job: 'Pipe repair', area: '1960s house', icon: 'pipe', quote: 'We were quoted for a full repipe elsewhere. ProFlow replaced the two bad runs instead, showed us the old pipe, and saved us thousands.' },
  { name: 'Kevin L.', job: 'Fixtures', area: 'Kitchen refit', icon: 'fixture', quote: 'Tap, disposal and dishwasher fitted in one visit. Everything leak-tested, and the cabinet under the sink was cleaner than before.' },
  { name: 'Rosa T.', job: 'Drain cleaning', area: 'Main line', icon: 'drain', quote: 'The camera showed roots in the main line. They cleared it, sent me the video, and the price matched the quote to the dollar.' },
  { name: 'Marcus B.', job: 'Emergency repair', area: 'No water, 6am', icon: 'emergency', quote: 'No water at all before work. The plumber found the failed valve, swapped it, and I was showered and out the door by eight.' },
];
