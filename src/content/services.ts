import { photos, type Photo } from './photos';

export type IconName = 'emergency' | 'drain' | 'leak' | 'heater' | 'pipe' | 'fixture';

export interface Service {
  slug: string;
  name: string;
  /** one line, from the shared content */
  short: string;
  /** what the customer notices */
  signs: string[];
  /** how ProFlow handles the job, in plain words */
  approach: string[];
  /** what to do while you wait (only where it is general, safe advice) */
  meanwhile?: string;
  icon: IconName;
  photo: Photo;
  /** two more photos of the same job, for the zoom-through frame */
  more: [Photo, Photo];
}

export const services: Service[] = [
  {
    slug: 'emergency-repairs',
    name: 'Emergency Repairs',
    short: 'Burst pipe, no water, flooding? A plumber on the way, day or night.',
    signs: [
      'Water coming through a ceiling or spreading across a floor',
      'A pipe that has split, frozen or come apart at a joint',
      'No water at any tap in the house',
      'A toilet or drain overflowing and still filling',
    ],
    approach: [
      'Call the emergency line and tell us what you can see. We talk you through shutting off the water while a plumber is sent.',
      'First job on arrival is to stop the water and make the area safe. Then we find the cause and tell you, in writing, what the repair will cost before we start it.',
      'If a full repair needs parts, we leave a safe temporary fix and book the rest at a time that suits you.',
    ],
    meanwhile: 'Turn off the water at the main stop valve, usually under the kitchen sink or where the supply enters the house. Switch off electrics near the leak if it is safe to reach the board.',
    icon: 'emergency',
    photo: photos.tapDark,
    more: [photos.wallFlow, photos.brassDrip],
  },
  {
    slug: 'drain-cleaning',
    name: 'Drain Cleaning',
    short: 'Slow sinks, blocked toilets and backed-up main lines, cleared and camera-checked.',
    signs: [
      'Sinks or showers that drain slowly or gurgle',
      'A toilet that rises before it clears',
      'Bad smells from plugholes or outside gullies',
      'Water backing up in more than one fixture at once',
    ],
    approach: [
      'We work out whether the blockage is in one fixture or further down the main line, because the fix is different.',
      'The line is cleared with the right tool for the pipe, not just the strongest one, then we run a camera down it so you can see it is clear and spot any damage.',
      'You get the footage explained in plain words, with any follow-up work priced before it is booked.',
    ],
    icon: 'drain',
    photo: photos.sinkBlue2,
    more: [photos.bathDrain, photos.wetDrain],
  },
  {
    slug: 'leak-detection',
    name: 'Leak Detection',
    short: 'We find hidden leaks behind walls and under floors without tearing everything up.',
    signs: [
      'A water bill that jumps without a reason',
      'Damp patches, bubbling paint or a musty smell',
      'The sound of running water when every tap is off',
      'Warm spots on a floor above hot-water pipes',
    ],
    approach: [
      'We start at the meter to confirm there is a leak and narrow down which part of the system it is on.',
      'Then we trace it with listening and moisture-reading equipment before opening anything, so the hole we make is small and in the right place.',
      'You see what we found before the repair is priced and agreed.',
    ],
    icon: 'leak',
    photo: photos.copperWall,
    more: [photos.rustyDrip, photos.brassTapDrops],
  },
  {
    slug: 'water-heaters',
    name: 'Water Heaters',
    short: 'Repair, flush or replace tank and tankless heaters, so the hot water comes back today.',
    signs: [
      'No hot water, or hot water that runs out fast',
      'Rumbling, popping or knocking from the tank',
      'Rusty or cloudy hot water',
      'Water pooling around the base of the heater',
    ],
    approach: [
      'We check whether the heater can be repaired before we talk about replacing it. Often it is a part, not the whole unit.',
      'If replacement makes more sense, you get the options and prices side by side, in writing, so you can choose.',
      'Every heater we touch is tested on a full heat-up before we leave.',
    ],
    icon: 'heater',
    photo: photos.heaterWrench,
    more: [photos.heaterOutside, photos.valveRoom],
  },
  {
    slug: 'pipe-repair',
    name: 'Pipe Repair & Repiping',
    short: 'From one cracked joint to a full copper or PEX repipe of an older home.',
    signs: [
      'Low water pressure that keeps getting worse',
      'Green or white crust on joints and fittings',
      'Pipes that bang when a tap is turned off',
      'Repeat leaks on the same run of old pipe',
    ],
    approach: [
      'For a single failure we repair the joint or section and check the pipe either side of it.',
      'For older homes we look at the whole system and tell you honestly whether patching will keep up or a repipe will save money over time.',
      'Repipes are planned room by room, with the water back on at the end of each working day where the job allows.',
    ],
    icon: 'pipe',
    photo: photos.roughIn,
    more: [photos.openWall, photos.brickPipes],
  },
  {
    slug: 'fixtures',
    name: 'Fixtures & Installs',
    short: 'Taps, toilets, showers, disposals and dishwashers fitted neatly and leak-tested.',
    signs: [
      'A tap that drips or a toilet that keeps running',
      'A new fixture bought and waiting to go in',
      'A shower with weak flow or swinging temperature',
      'A disposal or dishwasher that leaks at the connection',
    ],
    approach: [
      'We fit what you have chosen, or help you pick something that suits your pipework and water pressure.',
      'Old fittings come out cleanly, new ones go in level and sealed, and every joint is leak-tested under pressure.',
      'We leave the area as we found it, with the old fixture taken away if you want.',
    ],
    icon: 'fixture',
    photo: photos.bathroomPro,
    more: [photos.bronzeSink, photos.chromeTap],
  },
];

export const serviceBySlug = (slug: string | null) => services.find((s) => s.slug === slug);
