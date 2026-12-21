/**
 * Ram's career, told once for every brand page (/uber now, /rapido next): the stops on his road, the trips to each
 * place, what he did there, and the helpers that order them. Nothing in here is a brand's wording.
 * A brand page adds its own rides (an idea for that company) and its own copy in its own file, e.g. lib/uber.ts.
 *
 * SOURCE OF TRUTH: Ram's resume. Where the resume and anything else disagree, the resume wins, and nothing is invented:
 * a field with no source is left out. The list of facts still owed by Ram is at the top of lib/uber.ts.
 *
 * The map positions (ROAD, `at`, `tag`) are the layout of /uber's life map. Another page may ignore them.
 */

import { FIG } from './figures';
/* ------------------------------------------------------------------ time */

/** "Today" on the map. One minute on the map is one month before this. */
export const NOW = '2026-12';
export const NOW_LABEL = 'December 2026';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Months between a 'YYYY-MM' date and today: the "min away" figure. */
export function minutesAway(when: string): number {
  const [y, m] = when.split('-').map(Number);
  const [ny, nm] = NOW.split('-').map(Number);
  return (ny - y) * 12 + (nm - m);
}
export const minLabel = (n: number) => `${n} min`;
/** '2026-05' → 'May 2026' */
export function monthLabel(when: string, short = false): string {
  const [y, m] = when.split('-').map(Number);
  const name = MONTHS[m - 1];
  return `${short ? name.slice(0, 3) : name} ${y}`;
}

/* ------------------------------------------------------------------ the map */

export type Pt = { x: number; y: number };

/** The one road of Ram's life, on a 1920 × 1200 map. Every stop sits on it. */
export const ROAD: Pt[] = [
  { x: 150, y: 220 },
  { x: 700, y: 220 },
  { x: 700, y: 430 },
  { x: 330, y: 430 },
  { x: 330, y: 700 },
  { x: 900, y: 700 },
  { x: 900, y: 330 },
  { x: 1300, y: 330 },
  { x: 1300, y: 620 },
  { x: 1620, y: 620 },
  { x: 1620, y: 960 },
  { x: 1100, y: 960 },
  { x: 1100, y: 790 },
];

export type StopId =
  | 'st-dominics' | 'ramjas' | 'amity' | 'ciena' | 'newral' | 'trucost' | 'masters-union' | 'you'
  | 'dance-wins' | 'world-battle' | 'choreography' | 'rank-1' | 'full-time' | 'edst' | 'cienagpt'
  | 'super-30' | 'tech-lead' | 'wingathon' | 'product-manager' | 'leetcase' | 'ingenious' | 'sortifystays'
  // stops that are on their own place's ride only (see `detail` below)
  | 'house-captain' | 'badminton-gold' | 'isro-project' | 'super30-ships' | 'gsoc-mentor' | 'synappses-lms' | 'synappses-team' | 'synappses-deck'
  | 'sortify-listings' | 'sortify-models' | 'trucost-sold' | 'trucost-launch' | 'trucost-ads' | 'netflix-fraternity'
  | 'unbothrrd-stalls' | 'unbothrrd-store' | 'unbothrrd-revenue' | 'leetcase-hints' | 'leetcase-users';

export type Stop = {
  id: StopId;
  /** 'place' = a square pin, somewhere Ram belonged. 'dot' = something he did there. */
  type: 'place' | 'dot' | 'you';
  name: string;
  /** Second line on the map label and in lists. */
  note?: string;
  /** 'YYYY-MM'. The "min away" figure is derived from this. */
  when: string;
  /** True when only the year is confirmed and the month comes from the approved map. OWED 7, 8, 9. */
  monthAssumed?: boolean;
  at: Pt;
  /** Where the name tag sits on the map (places only). */
  tag?: Pt;
  /** The trip this stop opens. */
  trip: CareerTripId;
  /** Listed under "Wins" in search. */
  win?: boolean;
  /**
   * Something Ram did at a place, shown as a stop on that place's own ride and in its story, but not on the road
   * from school to today, which keeps to its milestones. Ram's rule (6 Dec 2026): every ride has at least one stop.
   * Each one restates a line of the resume or of the place's own entry here; only the year is shown, never a month.
   */
  detail?: boolean;
};

/** Every stop, in road order from Mathura to today. */
const ALL_STOPS: Stop[] = [
  { id: 'st-dominics', type: 'place', name: 'St. Dominic’s School', note: 'Mathura. Class 12, 91%', when: '2019-04', monthAssumed: true, at: { x: 150, y: 220 }, tag: { x: 240, y: 150 }, trip: 'st-dominics' },
  { id: 'house-captain', type: 'dot', name: 'House Captain', when: '2019-04', monthAssumed: true, at: { x: 150, y: 220 }, trip: 'st-dominics', detail: true },
  { id: 'badminton-gold', type: 'dot', name: 'Badminton gold medal', when: '2019-04', monthAssumed: true, at: { x: 150, y: 220 }, trip: 'st-dominics', detail: true },
  { id: 'ramjas', type: 'place', name: 'Ramjas College', note: 'Delhi. BSc Physical Sciences', when: '2019-08', at: { x: 343, y: 220 }, tag: { x: 447, y: 300 }, trip: 'ramjas' },
  { id: 'dance-wins', type: 'dot', name: '10 college dance wins', when: '2020-06', monthAssumed: true, at: { x: 700, y: 344 }, trip: 'dance', win: true },
  { id: 'world-battle', type: 'dot', name: 'World dance battle, Top 16', when: '2021-06', monthAssumed: true, at: { x: 330, y: 551 }, trip: 'dance', win: true },
  { id: 'choreography', type: 'dot', name: 'President, Ramjas Dance Society', when: '2021-09', monthAssumed: true, at: { x: 330, y: 696 }, trip: 'dance' },
  { id: 'amity', type: 'place', name: 'Amity University', note: 'Noida. MCA', when: '2022-08', at: { x: 855, y: 700 }, tag: { x: 737, y: 776 }, trip: 'amity' },
  { id: 'rank-1', type: 'dot', name: 'Rank 1 coder of 400+', when: '2023-05', monthAssumed: true, at: { x: 918, y: 330 }, trip: 'amity', win: true },
  { id: 'ingenious', type: 'place', name: 'Ingenious Research Solutions', note: 'Noida. Research intern', when: '2023-06', at: { x: 1100, y: 330 }, tag: { x: 1000, y: 400 }, trip: 'ingenious' },
  { id: 'isro-project', type: 'dot', name: 'ISRO blockchain project', when: '2023-07', monthAssumed: true, at: { x: 1100, y: 330 }, trip: 'ingenious', detail: true },
  { id: 'ciena', type: 'place', name: 'Ciena', note: 'Gurugram. Intern, then engineer', when: '2024-01', at: { x: 1300, y: 334 }, tag: { x: 1326, y: 258 }, trip: 'ciena' },
  { id: 'full-time', type: 'dot', name: 'Full-time engineer', when: '2024-07', at: { x: 1302, y: 620 }, trip: 'ciena' },
  { id: 'edst', type: 'dot', name: 'EDST award, 4 of 14,000', when: '2024-10', monthAssumed: true, at: { x: 1447, y: 620 }, trip: 'ciena', win: true },
  { id: 'cienagpt', type: 'dot', name: 'Top 10, CienaGPT AI hackathon', when: '2024-12', monthAssumed: true, at: { x: 1543, y: 620 }, trip: 'ciena', win: true },
  { id: 'super-30', type: 'place', name: 'Super 30 Hacker House', note: '100xSchool. 1 of 30 builders', when: '2025-07', at: { x: 1604, y: 960 }, tag: { x: 1478, y: 866 }, trip: 'super-30' },
  { id: 'super30-ships', type: 'dot', name: 'Products shipped on nights and weekends', when: '2025-08', monthAssumed: true, at: { x: 1604, y: 960 }, trip: 'super-30', detail: true },
  { id: 'newral', type: 'place', name: 'Newral', note: 'Noida. Engineer, then product', when: '2025-10', at: { x: 1556, y: 960 }, tag: { x: 1658, y: 1040 }, trip: 'newral' },
  { id: 'synappses-lms', type: 'dot', name: 'Synappses, an AI LMS for coaching centres', when: '2025-11', monthAssumed: true, at: { x: 1556, y: 960 }, trip: 'synappses', detail: true },
  { id: 'tech-lead', type: 'dot', name: 'Tech Lead and Employee of the Year', when: '2025-12', at: { x: 1459, y: 960 }, trip: 'newral', win: true },
  { id: 'sortifystays', type: 'dot', name: 'SortifyStays, Product Lead', note: 'Gurugram. PG and hostel discovery', when: '2025-12', at: { x: 1363, y: 960 }, trip: 'sortifystays' },
  { id: 'gsoc-mentor', type: 'dot', name: 'Students Affairs Head, Super 30', when: '2026-01', monthAssumed: true, at: { x: 1363, y: 960 }, trip: 'super-30', detail: true },
  { id: 'sortify-listings', type: 'dot', name: '110 unique listings', when: '2026-02', monthAssumed: true, at: { x: 1363, y: 960 }, trip: 'sortifystays', detail: true },
  { id: 'synappses-team', type: 'dot', name: 'A 20-member team', when: '2026-02', monthAssumed: true, at: { x: 1363, y: 960 }, trip: 'synappses', detail: true },
  { id: 'sortify-models', type: 'dot', name: '2 revenue models', when: '2026-03', monthAssumed: true, at: { x: 1363, y: 960 }, trip: 'sortifystays', detail: true },
  { id: 'synappses-deck', type: 'dot', name: 'Investor pitch deck', when: '2026-03', monthAssumed: true, at: { x: 1363, y: 960 }, trip: 'synappses', detail: true },
  { id: 'wingathon', type: 'dot', name: 'YC VibeCon Wingathon winner', when: '2026-04', at: { x: 1267, y: 960 }, trip: 'newral', win: true },
  { id: 'product-manager', type: 'dot', name: 'Product Lead', when: '2026-05', at: { x: 1219, y: 960 }, trip: 'newral' },
  { id: 'trucost', type: 'place', name: 'TruCost', note: 'Ride-hailing app, built and sold', when: '2026-06', at: { x: 1171, y: 960 }, tag: { x: 1312, y: 1076 }, trip: 'trucost' },
  { id: 'trucost-sold', type: 'dot', name: `App sold for ${FIG.sold}`, when: '2026-06', monthAssumed: true, at: { x: 1171, y: 960 }, trip: 'trucost', detail: true },
  { id: 'trucost-launch', type: 'dot', name: `${FIG.drivers} drivers at launch`, when: '2026-07', monthAssumed: true, at: { x: 1171, y: 960 }, trip: 'trucost', detail: true },
  { id: 'trucost-ads', type: 'dot', name: 'In-cab tablet ads', when: '2026-08', monthAssumed: true, at: { x: 1171, y: 960 }, trip: 'trucost', detail: true },
  { id: 'masters-union', type: 'place', name: 'Masters’ Union', note: 'Gurugram. PGP, now', when: '2026-07', at: { x: 1123, y: 960 }, tag: { x: 880, y: 1060 }, trip: 'masters-union' },
  { id: 'netflix-fraternity', type: 'dot', name: 'Netflix Fraternity, 4 of 430', when: '2026-08', monthAssumed: true, at: { x: 1123, y: 960 }, trip: 'masters-union', detail: true },
  { id: 'leetcase', type: 'dot', name: 'LeetCase launched', when: '2026-08', at: { x: 1100, y: 886 }, trip: 'leetcase' },
  { id: 'unbothrrd-stalls', type: 'dot', name: 'Pop-up stalls', when: '2026-08', monthAssumed: true, at: { x: 1100, y: 886 }, trip: 'unbothrrd', detail: true },
  { id: 'unbothrrd-store', type: 'dot', name: 'Online storefront', when: '2026-09', monthAssumed: true, at: { x: 1100, y: 886 }, trip: 'unbothrrd', detail: true },
  { id: 'leetcase-hints', type: 'dot', name: 'Hints and a guided solve flow', when: '2026-09', monthAssumed: true, at: { x: 1100, y: 886 }, trip: 'leetcase', detail: true },
  { id: 'unbothrrd-revenue', type: 'dot', name: `${FIG.sales} revenue`, when: '2026-10', monthAssumed: true, at: { x: 1100, y: 886 }, trip: 'unbothrrd', detail: true },
  { id: 'leetcase-users', type: 'dot', name: `${FIG.leetUsers} users, 70% activation`, when: '2026-10', monthAssumed: true, at: { x: 1100, y: 886 }, trip: 'leetcase', detail: true },
  { id: 'you', type: 'you', name: 'You are here', note: `Ram, ${NOW_LABEL}`, when: NOW, at: { x: 1100, y: 790 }, trip: 'story' },
];

/** The road from school to today: every stop except the ones that belong only to a place's own ride. */
export const STOPS: Stop[] = ALL_STOPS.filter((s) => !s.detail);
/** What Ram did at a place, in order: the stops of that place's own ride. */
export const RIDE_STOPS: Stop[] = ALL_STOPS.filter((s) => s.detail);
export const stop = (id: StopId): Stop => ALL_STOPS.find((s) => s.id === id)!;

/**
 * What each stop is called while riding past it: one short line that says what happened there.
 * Ram asked for these on 5 Dec 2026 ("Joined Ciena", "Joined Super 30 Hacker House"). Each one restates its stop above.
 */
export const STOP_TITLE: Record<StopId, string> = {
  'st-dominics': 'Finished school at St. Dominic’s',
  ramjas: 'Joined Ramjas College',
  'dance-wins': 'Won 10 college dance titles',
  'world-battle': 'Reached a world dance Top 16',
  choreography: 'Led the Ramjas Dance Society',
  amity: 'Joined Amity for an MCA',
  'rank-1': 'Ranked 1 of 400+ coders',
  ingenious: 'Interned at Ingenious Research',
  ciena: 'Joined Ciena',
  'full-time': 'Went full-time at Ciena',
  edst: 'Won Ciena’s EDST award',
  cienagpt: 'Top 10 at the CienaGPT hackathon',
  'super-30': 'Joined Super 30 Hacker House',
  newral: 'Joined Newral',
  'tech-lead': 'Became Tech Lead at Newral',
  sortifystays: 'Led product at SortifyStays',
  wingathon: 'Won the YC VibeCon Wingathon',
  'product-manager': 'Became Product Lead',
  trucost: 'Built and sold TruCost',
  'masters-union': 'Joined Masters’ Union',
  leetcase: 'Launched LeetCase',
  you: 'Today',
  'house-captain': 'Served as House Captain',
  'badminton-gold': 'Won a badminton gold',
  'isro-project': 'Worked on an ISRO project',
  'super30-ships': 'Shipped products after work',
  'gsoc-mentor': 'Became Students Affairs Head',
  'synappses-lms': 'Product Manager, Synappses',
  'synappses-team': 'Led a 20-member team',
  'synappses-deck': 'Designed the investor deck',
  'sortify-listings': 'Grew to 110 listings',
  'sortify-models': 'Designed 2 revenue models',
  'trucost-sold': 'Sold the app to the founder',
  'trucost-launch': 'Launched on both app stores',
  'trucost-ads': 'Monetised with in-cab ads',
  'netflix-fraternity': 'Joined the Netflix Fraternity',
  'unbothrrd-stalls': 'Sold at pop-up stalls',
  'unbothrrd-store': 'Ran the online storefront',
  'unbothrrd-revenue': `Reached ${FIG.sales} in revenue`,
  'leetcase-hints': 'Shipped a guided solve flow',
  'leetcase-users': `Onboarded ${FIG.leetUsers} users`,
};
/**
 * What Ram did at each stop, in one line. It hangs under that stop's picture on the gallery walls, below the title above.
 * Every number is the resume's; stops the resume does not cover say only what their map label already says.
 */
export const STOP_LINE: Record<StopId, string> = {
  'st-dominics': 'Scored 91% in Class 12, in Mathura.',
  ramjas: 'Started a BSc at Delhi University.',
  'dance-wins': 'Competed across colleges and won 10 times.',
  'world-battle': 'Represented India at Chicago Footworkology.',
  choreography: 'Choreographed, and ran 10+ outstation fests.',
  amity: 'Moved to software. Finished with an 8.04 CGPA.',
  'rank-1': 'Top coder of the batch, with a Day-0 placement.',
  ingenious: 'Worked as a research intern in Noida.',
  ciena: 'As an intern, saved 180 people 3+ hours a day.',
  'full-time': 'Cut SLA breaches 35% and $30K+ in software costs.',
  edst: 'First new grad to win it. 4 of 14,000 employees.',
  cienagpt: 'Won among 800 employees at an AI agent hackathon.',
  'super-30': 'Picked as 1 of 30 builders in India.',
  newral: 'Built an AI learning platform and a voice agent platform.',
  'tech-lead': 'Raised sprint efficiency 20%. Employee of the Year.',
  sortifystays: 'Led product for PG and hostel discovery.',
  wingathon: 'Built and pitched the best product in 24 hours.',
  'product-manager': `Grew the business from ${FIG.mrr} MRR with the Founder.`,
  trucost: 'Product Manager on contract, for a ride-hailing app.',
  'masters-union': `Built unBothrrd to ${FIG.sales} revenue on a ₹50K budget.`,
  leetcase: 'Took it from a PRD to a live MVP.',
  you: 'Studying at Masters’ Union and building LeetCase.',
  'house-captain': 'House Captain at St. Dominic’s.',
  'badminton-gold': 'Gold medallist in badminton at school.',
  'isro-project': 'Supported a blockchain prototype for data security.',
  'super30-ships': 'Built on nights and weekends, beside a full-time job.',
  'gsoc-mentor': 'Guided 30+ students for Google Summer of Code 2026.',
  'synappses-lms': 'An AI LMS that takes coaching centres online.',
  'synappses-team': 'Across product, operations and GTM.',
  'synappses-deck': 'Product vision, market and growth strategy.',
  'sortify-listings': 'Onboarded 187 PG and hostel properties.',
  'sortify-models': 'Flatmate and co-sharing, after weighing subscriptions.',
  'trucost-sold': `Built it, sold it for ${FIG.sold}, then stayed to scale it.`,
  'trucost-launch': `Hired and led the dev team. ${FIG.drivers} drivers onboarded.`,
  'trucost-ads': 'Ran advertiser outreach and deals for the tablet.',
  'netflix-fraternity': 'Core member, one of 4 picked from 430.',
  'unbothrrd-stalls': 'Tested products and pricing face to face.',
  'unbothrrd-store': 'Iterated creatives on conversion data.',
  'unbothrrd-revenue': 'On a ₹50K ads and stalls budget.',
  'leetcase-hints': 'Hints, tested with A/B tests and surveys.',
  'leetcase-users': 'At 70% activation.',
};
/** The eight places with square pins, plus "You are here". */
export const PLACES = STOPS.filter((s) => s.type !== 'dot');

/* ------------------------------------------------------------------ trips */

/** A trip to somewhere on Ram's road. A brand page adds its own (its idea ride) in its own file. */
export type CareerTripId =
  | 'trucost' | 'newral' | 'ciena' | 'leetcase' | 'unbothrrd' | 'synappses' | 'sortifystays' | 'super-30' | 'dance'
  | 'st-dominics' | 'ramjas' | 'amity' | 'masters-union' | 'ingenious'
  | 'story';

export type Pictogram = 'car' | 'chart' | 'building' | 'doc' | 'bag' | 'cap' | 'code' | 'music' | 'bulb' | 'route' | 'pin';

/** `Id` widens when a brand page adds trips of its own, e.g. Trip<TripId> in lib/uber.ts. */
export type Trip<Id extends string = CareerTripId> = {
  id: Id;
  name: string;
  /** One line under the name in search and on cards. */
  sub: string;
  icon: Pictogram;
  /** Where the route starts and ends on the map. Most trips start at "You are here". */
  from: StopId;
  to: StopId;
  /** Shown instead of the derived minutes when the dates are not known (OWED 4). */
  noMinutes?: boolean;
  /** The line Ram held, for "Meet Ram at the pickup point: …". */
  pickup: string;
  /** One paragraph for the "Now showing" panel and the top of the full story. */
  blurb: string;
  /** The two ends of the trip, shown in the route box of Trip details. */
  leg?: [{ title: string; when: string }, { title: string; when: string }];
  /** The blue row. */
  result?: { sub: string; value: string };
  /** The row under it: a headline, an optional green badge and a grey line. */
  proof?: { title: string; badge?: string; note?: string };
  /** Full story only. */
  problem?: string;
  /** What Ram did. Also the three ticks in "Now showing". */
  did?: string[];
  /** Something Ram multiplied here, shown as a surge multiplier. From the resume only. */
  surge?: { x: string; line: string };
  /** What Ram learned here, in his own words. Never drafted for him: the arrival sheet leaves the section out until he writes it. */
  learned?: string[];
  /** Ruled receipt rows. "Distance from today" is added automatically when the minutes are known. */
  receipt?: { label: string; value: string }[];
  /** Activity tab: the grey line above the name, and the date tile. */
  activity?: { role: string; when: string; line: string };
  /** One of the five chapters counted in Account › Chapters explored. */
  chapter?: boolean;
};

/** Every trip on Ram's road, in the order search and the cards list them. A brand page puts its idea ride before 'story'. */
export const CAREER_TRIPS: Trip[] = [
  {
    id: 'trucost',
    name: 'TruCost',
    sub: 'Ride-hailing app, built and sold',
    icon: 'car',
    from: 'you',
    to: 'trucost',
    pickup: 'Product Manager, 2026',
    blurb: 'A ride-hailing app with an in-cab tablet that earns from advertisers during the ride.',
    leg: [
      { title: 'Took the contract as Product Manager', when: 'June 2026' },
      { title: 'Both apps live on the App Store and Play Store', when: 'By September 2026' }, // the contract's last month on the resume
    ],
    result: { sub: 'Sold to the founder', value: `${FIG.sold}` },
    proof: { title: `${FIG.drivers} drivers onboarded`, badge: 'Live on both app stores', note: 'Hired and led the development team' },
    problem: 'Ride margins are thin, and the rider’s attention during a ride goes unused.',
    did: ['Built the app for iOS and Android', 'Ran advertiser outreach and deals', 'Designed rider fares and offers'],
    receipt: [
      { label: 'Drivers onboarded', value: FIG.drivers },
      { label: 'Sold to the founder for', value: `${FIG.sold}` },
    ],
    activity: { role: 'Built and sold', when: '2026-06', line: `${FIG.drivers} drivers, sold for ${FIG.sold}` },
    chapter: true,
  },
  {
    id: 'newral',
    name: 'Newral',
    sub: `${FIG.mrr} MRR, as Product Lead`,
    icon: 'chart',
    from: 'you',
    to: 'newral',
    pickup: 'Product Lead, 2025',
    blurb: 'A product studio in Noida. Ram joined as a Software Engineer, became Tech Lead, then Product Lead, and led Synappses, its AI SaaS LMS for coaching centres.',
    leg: [
      { title: 'Joined as a Software Engineer', when: 'October 2025' },
      { title: 'Product Lead', when: 'To May 2026' },
    ],
    result: { sub: `MRR, up from ${FIG.mrrFrom}`, value: `${FIG.mrrTo}` },
    proof: { title: 'Cut cloud costs by 50% with zero downtime', badge: 'Employee of the Year, 2025', note: `Led a ${FIG.team}-member team on Synappses` },
    did: [`Scaled the business from ${FIG.mrr} MRR: GTM, pricing, customer acquisition and monetisation`, 'Doubled user engagement with in-product campaigns, and grew platform traffic 25%', 'Cut cloud costs 50% with zero downtime by moving AWS and GCP to ACE Cloud'],
    receipt: [
      { label: 'MRR', value: `${FIG.mrr}` },
      { label: 'Cloud costs', value: 'Down 50%' },
      { label: 'Manual work saved', value: '90+ hrs a month' },
    ],
    surge: { x: '2x', line: 'User engagement, doubled with in-product campaigns' },
    activity: { role: 'Product Lead', when: '2026-05', line: `${FIG.mrr} MRR, cloud costs down 50%` },
    chapter: true,
  },
  {
    id: 'ciena',
    name: 'Ciena',
    sub: '4 of 14,000 to win the annual award',
    icon: 'building',
    from: 'you',
    to: 'ciena',
    pickup: 'IT Applications Analyst, 2024',
    blurb: 'A NYSE-listed networking company. Ram ran enterprise automation and tool adoption, and won its annual award as a new grad.',
    leg: [
      { title: 'Joined as an IT/Ops intern', when: 'January 2024' },
      { title: 'IT Applications Analyst, Communications and Collaborations', when: 'July 2024 to October 2025' },
    ],
    result: { sub: 'Annual award winners, of 14,000', value: '4' },
    proof: { title: 'Cut $30K+ in yearly software spend', badge: '35% fewer SLA breaches', note: 'First new grad to win the EDST Customer’s First Award' },
    did: ['Saved 4+ hours a day across 5+ global teams', 'Cut SLA breaches by 35% with new workflows', 'Audited licences and removed $30K+ of yearly cost'],
    receipt: [
      { label: 'Annual award', value: '4 of 14,000' },
      { label: 'CienaGPT AI hackathon', value: 'Top 10 of 800' },
    ],
    activity: { role: 'IT Applications Analyst', when: '2024-01', line: '4 of 14,000 won the annual award' },
    chapter: true,
  },
  {
    // From the site's own experience list (lib/data.ts): a two-month research internship. Nothing else is known, so nothing else is said.
    id: 'ingenious',
    name: 'Ingenious Research Solutions',
    sub: 'Research intern on an ISRO project',
    icon: 'doc',
    from: 'you',
    to: 'ingenious',
    pickup: 'Research Intern, 2023',
    blurb: 'A research firm in Noida. Ram interned on an ISRO project on blockchain-based data security for distributed systems.',
    leg: [
      { title: 'Joined as a Research Intern', when: 'June 2023' },
      { title: 'Internship completed', when: 'July 2023' },
    ],
    result: { sub: 'Blockchain research project', value: 'ISRO' },
    did: ['Supported ISRO’s project introducing a blockchain-based prototype to improve data security in distributed systems'],
    receipt: [{ label: 'Internship', value: '2 months' }],
  },
  {
    id: 'leetcase',
    name: 'LeetCase',
    sub: 'AI-graded case practice for MBA aspirants',
    icon: 'doc',
    from: 'you',
    to: 'leetcase',
    pickup: 'Founder, 2026',
    blurb: 'An AI-graded practice platform for consulting cases and guesstimates, taken from a PRD to a live product.',
    leg: [
      { title: 'Started, from a PRD to an MVP', when: '2026' },
      { title: `${FIG.leetUsers} users onboarded, at 70% activation`, when: 'To date' },
    ],
    result: { sub: 'Users onboarded, at 70% activation', value: `${FIG.leetUsers}` },
    proof: { title: 'Owned the product from PRD to MVP launch and roadmap', badge: '70% activation', note: 'Hints and a guided solve flow, shipped via A/B tests' },
    problem: 'Case and guesstimate prep is scattered across PDFs and group chats, with no structured way to practise, get hints or track progress.',
    did: ['Owned the full product lifecycle, from PRD to MVP launch and roadmap', 'Shipped hints and a guided solve flow via A/B testing and consumer surveys', 'Lifted activation, retention and DAU'],
    receipt: [
      { label: 'Users', value: `${FIG.leetUsers}` },
      { label: 'Activation', value: '70%' },
    ],
    activity: { role: 'Founder', when: '2026-08', line: `${FIG.leetUsers} users, 70% activation` },
    chapter: true,
  },
  {
    id: 'unbothrrd',
    name: 'unBothrrd',
    sub: `D2C brand, ${FIG.sales} in revenue`,
    icon: 'bag',
    from: 'you',
    to: 'masters-union', // it has no stop of its own: it is a Masters' Union venture
    noMinutes: true,
    pickup: 'Founder, 2026',
    blurb: 'A D2C brand sold through offline pop-up stalls and an online storefront, at Masters’ Union.',
    result: { sub: 'Revenue in 2 months, on a ₹50K ads and stalls budget', value: `${FIG.sales}` },
    proof: { title: 'Ran the brand’s P&L end to end', note: 'Fulfilment, inventory and support automated' },
    did: [`Generated ${FIG.sales} revenue in 2 months on a ₹50K ads and stalls budget`, 'Tested products and pricing face to face at stalls, then iterated storefront creatives on conversion data', 'Automated fulfilment, inventory and support workflows'],
    receipt: [
      { label: 'Revenue', value: `${FIG.sales}` },
      { label: 'Ads and stalls budget', value: '₹50K' },
    ],
  },
  {
    id: 'synappses',
    name: 'Synappses',
    sub: 'AI SaaS LMS for coaching centres, at Newral',
    icon: 'cap',
    from: 'you',
    to: 'newral', // it has no stop of its own on the map: it was a project inside Newral
    pickup: 'Product Manager, 2025',
    // The resume (4 Dec 2026) says Co-Founder; Ram asked for Product Manager here on 13 Dec 2026, as on the main site. He describes it as a project inside Newral, so it is shown inside the Newral case, not as a product of its own.
    blurb: 'An AI SaaS LMS that helps B2B coaching centres take their teaching online. A project inside Newral.',
    leg: [
      { title: 'Joined Newral', when: 'October 2025' },
      { title: 'Product Manager, Synappses', when: 'To May 2026' },
    ],
    result: { sub: 'People in the cross-functional team Ram led', value: `${FIG.team}` },
    proof: { title: 'Designed the investor pitch deck', note: 'Product vision, market opportunity and growth strategy' },
    did: [`Led a ${FIG.team}-member cross-functional team across product, operations and GTM`, 'Designed the investor pitch deck: product vision, market opportunity and growth strategy'],
    receipt: [{ label: 'Team led', value: `${FIG.team} people` }],
  },
  {
    // Not on the resume of 4 Dec 2026. The title, place and dates (Product Lead, Gurugram, Dec 2025 to Mar 2026) and
    // every line are from ResumeProd.pdf; Ram asked for it on the Projects tab, with its own stop, on 5 Dec 2026.
    id: 'sortifystays',
    name: 'SortifyStays',
    sub: 'A discovery website for PGs and hostels',
    icon: 'building',
    from: 'you',
    to: 'sortifystays',
    pickup: 'Product Lead, Dec 2025',
    leg: [
      { title: 'Joined as Product Lead, Gurugram', when: 'Dec 2025' },
      { title: 'Last month as Product Lead', when: 'Mar 2026' },
    ],
    blurb: 'A discovery website for PGs and hostels.',
    result: { sub: 'Unique listings, from 187 properties onboarded', value: '110' },
    did: ['Shipped the complete PG and hostel discovery website: design, development and cross-functional coordination', 'Grew inventory to 110 unique listings by onboarding 187 PG and hostel properties', 'Created 2 revenue models, flatmate and co-sharing, by evaluating subscriptions and revenue streams'],
    receipt: [
      { label: 'Unique listings', value: '110' },
      { label: 'Properties onboarded', value: '187' },
      { label: 'Revenue models', value: '2' },
    ],
  },
  {
    id: 'super-30',
    name: 'Super 30 Hacker House',
    sub: '1 of 30 builders, 100xSchool',
    icon: 'code',
    from: 'you',
    to: 'super-30',
    pickup: 'Builder, 2025',
    blurb: 'The Super 30 Hacker House at 100xSchool, funded by YC. Ram was one of 30 builders picked nationwide, while working full-time.',
    leg: [
      { title: 'Selected for the Hacker House', when: 'July 2025' },
      { title: 'Students Affairs Head', when: '2026' },
    ],
    result: { sub: 'Builders picked nationwide', value: '1 of 30' },
    proof: { title: 'Mentored 30+ students for Google Summer of Code', note: 'Alongside a full-time job' },
    receipt: [
      { label: 'Selected', value: '1 of 30' },
      { label: 'Students mentored', value: '30+' },
    ],
  },
  {
    id: 'dance',
    name: 'Dance',
    sub: 'Represented India at a world final',
    icon: 'music',
    from: 'you',
    to: 'world-battle',
    pickup: 'Dancer, 2021',
    blurb: 'Before code and product, Ram danced. He represented India at the Chicago Footworkology World Final.',
    leg: [
      { title: 'Won 10+ inter-college competitions', when: '2020' },
      { title: 'Chicago Footworkology World Final', when: '2021' },
    ],
    result: { sub: 'Worldwide, representing India', value: 'Top 16' },
    proof: { title: 'President, Ramjas Dance Society', badge: 'World Top 16', note: 'Coordinated 10+ outstation fests' },
    receipt: [
      { label: 'World final', value: 'Top 16' },
      { label: 'Inter-college titles', value: '10+' },
    ],
  },
  {
    id: 'st-dominics',
    name: 'St. Dominic’s School',
    sub: 'Mathura, where it started',
    icon: 'pin',
    from: 'you',
    to: 'st-dominics',
    pickup: 'Student, 2019',
    blurb: 'Where the road starts: St. Dominic’s Sr. Sec. School in Mathura.',
    result: { sub: 'Class 12, all-batch top 10%', value: '91%' },
    proof: { title: 'House Captain', note: 'Badminton gold medallist' },
    receipt: [
      { label: 'Class 12', value: '91%' },
      { label: 'In the batch', value: 'Top 10%' },
    ],
  },
  {
    id: 'ramjas',
    name: 'Ramjas College',
    sub: 'Physical Sciences and the dance years',
    icon: 'pin',
    from: 'you',
    to: 'ramjas',
    pickup: 'Student, 2019',
    blurb: 'BSc Physical Sciences at the University of Delhi, where the stage became a second classroom.',
    leg: [
      { title: 'Joined BSc Physical Sciences', when: 'August 2019' },
      { title: 'President, Ramjas Dance Society', when: '2021' },
    ],
    result: { sub: 'Inter-college dance titles', value: '10+' },
    proof: { title: 'Represented India at a world dance battle', badge: 'Top 16 worldwide', note: 'Chicago Footworkology World Final, 2021' },
    receipt: [
      { label: 'Dance titles', value: '10+' },
      { label: 'World final', value: 'Top 16' },
    ],
  },
  {
    id: 'amity',
    name: 'Amity University',
    sub: 'MCA, rank 1 coder of 400+',
    icon: 'pin',
    from: 'you',
    to: 'amity',
    pickup: 'Student, 2022',
    blurb: 'The switch from the stage to software: an MCA in Noida.',
    leg: [
      { title: 'Started the MCA', when: '2022' },
      { title: 'Day-0 placement at Ciena', when: '2023' },
    ],
    result: { sub: 'Coder of the batch, of 400+', value: 'Rank 1' },
    proof: { title: 'Graduated with an 8.04 CGPA', note: 'Day-0 placement at Ciena' },
    receipt: [
      { label: 'Batch rank in coding', value: '1 of 400+' },
      { label: 'CGPA', value: '8.04' },
    ],
  },
  {
    id: 'masters-union',
    name: 'Masters’ Union',
    sub: 'PGP in Technology and Business, Gurugram',
    icon: 'pin',
    from: 'you',
    to: 'masters-union',
    pickup: 'PGP student, 2026',
    blurb: 'Where Ram is now: a PGP in Technology and Business Management, learning business by running one.',
    leg: [
      { title: 'Joined the PGP', when: 'July 2026' },
      { title: 'Building LeetCase and unBothrrd', when: 'Now' },
    ],
    result: { sub: 'Revenue from unBothrrd, in 2 months', value: `${FIG.sales}` },
    proof: { title: 'First core member, Netflix Fraternity', badge: '4 of 430', note: 'Rank 3 in dropshipping' },
    receipt: [
      { label: 'D2C revenue, in 2 months', value: `${FIG.sales}` },
      { label: 'Netflix Fraternity', value: '4 of 430' },
    ],
  },
  {
    id: 'story',
    name: 'Ride through Ram’s story',
    sub: 'Mathura to today',
    icon: 'route',
    from: 'st-dominics',
    to: 'you',
    pickup: 'St. Dominic’s School, 2019',
    blurb: 'One road from a school in Mathura to today. Two reroutes on the way: from the stage to software, and from engineering to product.',
    did: ['Physical Sciences, then dance', 'Code: rank 1 of the batch, then Ciena', 'Product: Newral, TruCost, Masters’ Union'],
    receipt: [
      // counted from STOPS, so the receipt, the map and the "n of N" label can never disagree
      { label: 'Places on the road', value: String(PLACES.filter((p) => p.type === 'place').length) },
      { label: 'Stops, start to finish', value: String(STOPS.length) },
      { label: 'Reroutes', value: '2' },
    ],
  },
];

/** Minutes from today to where the trip ends, or null when its dates are not known. */
export function tripMinutes(t: Trip<string>): number | null {
  if (t.noMinutes) return null;
  const end = t.to === 'you' ? t.from : t.to;
  return minutesAway(stop(end).when);
}

/**
 * The stops a full story visits, in the order they happened: the trip's own.
 * The whole road counts every stop, "Ram, today" included, so its story and its ride show the same total.
 */
export const ownStops = (t: Trip<string>): Stop[] => (t.id === 'story' ? STOPS : stopsOf(t.id));
/** Everything filed under one trip, its ride-only stops included, in the order it happened. A brand's idea ride has none. */
export function stopsOf(id: string): Stop[] {
  return ALL_STOPS.filter((x) => x.type !== 'you' && x.trip === id).sort((a, b) => a.when.localeCompare(b.when));
}

/**
 * A destination's route, for the "Route to …" sheet on Home: where that chapter starts, the stops on the way in the
 * order they happened, and the destination itself. Every stop is one of the Journey's own stops, so the count here
 * and the count on the Journey tab come from the same list and cannot disagree.
 * Two chapters also take stops that the Journey files under another trip but that happened there (approved by Ram, 2 Dec 2026):
 * Ramjas takes the three dance stops, and Masters' Union takes the LeetCase launch.
 */
const ROUTE_ALSO: Partial<Record<string, StopId[]>> = {
  ramjas: ['dance-wins', 'world-battle', 'choreography'],
  'masters-union': ['leetcase', 'unbothrrd-revenue'],
};
export function routeOf(t: Trip<string>): { pickup: Stop | null; stops: Stop[] } {
  const ids = new Set<StopId>(ROUTE_ALSO[t.id] ?? []);
  const all = ALL_STOPS.filter((x) => x.type !== 'you' && (x.trip === t.id || ids.has(x.id))).sort((a, b) => a.when.localeCompare(b.when));
  // the chapter starts at its place (joining it); with no place of its own, at its first stop
  const pickup = all.find((x) => x.type === 'place') ?? all[0] ?? null;
  return { pickup, stops: all.filter((x) => x !== pickup) };
}

/** What a ride passes before it reaches its place, in order: the same stops as the route sheet, less the place itself. */
export function rideEvents(t: Trip<string>): Stop[] {
  const { pickup, stops } = routeOf(t);
  return [...(pickup && pickup.type === 'dot' ? [pickup] : []), ...stops];
}

/** Where the road turns: shown as "Rerouted" in the story ride. The stop named is the first one after the turn. */
export const REROUTES: { before: StopId; text: string }[] = [
  { before: 'amity', text: 'Rerouted: from the stage to software' },
  { before: 'product-manager', text: 'Rerouted: from engineering to product' },
];
