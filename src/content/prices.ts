/**
 * Common jobs with starting prices: SAMPLE figures for the capstone, set from typical 2026 US residential
 * ranges (HomeGuide, Angi, Thumbtack cost guides) and rounded the way a local firm would quote them.
 * Replace with ProFlow's own rate card before launch.
 */
export interface JobPrice { job: string; time: string; from: string; slug: string }

export const jobPrices: JobPrice[] = [
  { job: 'Service call and diagnosis', time: '30–60 min', from: '$89', slug: 'emergency-repairs' },
  { job: 'Unblock a sink, tub or toilet', time: 'About 1 hr', from: '$149', slug: 'drain-cleaning' },
  { job: 'Main sewer line clear + camera check', time: '2–3 hrs', from: '$349', slug: 'drain-cleaning' },
  { job: 'Leak detection, no tearing out', time: '1–3 hrs', from: '$249', slug: 'leak-detection' },
  { job: 'Burst or split pipe repair', time: '1–2 hrs', from: '$229', slug: 'pipe-repair' },
  { job: 'Tap or faucet replacement', time: 'About 1 hr', from: '$179', slug: 'fixtures' },
  { job: 'Toilet replacement', time: '2 hrs', from: '$289', slug: 'fixtures' },
  { job: 'Garbage disposal install', time: 'About 1 hr', from: '$239', slug: 'fixtures' },
  { job: 'Water-heater flush and service', time: 'About 1 hr', from: '$129', slug: 'water-heaters' },
  { job: 'Tank water heater, 40–50 gal, supplied and fitted', time: 'Half a day', from: '$1,450', slug: 'water-heaters' },
  { job: 'Tankless water heater, supplied and fitted', time: '1 day', from: '$2,900', slug: 'water-heaters' },
  { job: 'Whole-home repipe in PEX', time: '2–4 days', from: 'Quoted on site', slug: 'pipe-repair' },
];

/** Starting price and usual time per service, shown on the service cards. */
export const serviceFrom: Record<string, { from: string; time: string }> = {
  'emergency-repairs': { from: '$89 call-out', time: 'With you in 60–90 min' },
  'drain-cleaning': { from: 'From $149', time: 'Same day' },
  'leak-detection': { from: 'From $249', time: '1–3 hrs' },
  'water-heaters': { from: 'From $129', time: 'Hot water back today' },
  'pipe-repair': { from: 'From $229', time: '1–2 hrs per repair' },
  fixtures: { from: 'From $179', time: 'Most fitted in 1 hr' },
};
