/**
 * Everything the /uber page says lives here: the Billboard, the phone app, the life map and every trip.
 * Edit this file to change a stop, a trip or a receipt.
 *
 * SOURCE OF TRUTH: Ram's resume (the copy he sent on 24 Nov 2026). He said that day that every number on the resume is real
 * and the portfolio's are not, so where the resume and anything else disagree (the briefs, lib/data.ts, an older note here),
 * the resume wins. Nothing here is invented: a field with no source is left out.
 * Two things are on this page but not on the resume, kept because Ram stated them himself: TruCost was sold for ₹2.5L,
 * and the idea for Uber.
 *
 * STILL OWED BY RAM (search for "OWED" below to find the spot each one fills):
 *  1. Inbox quotes: done on 4 Dec 2026 with three LinkedIn recommendations. A quote from the TruCost founder is still welcome.
 *  2. "Lost and found": what did not work, and what he learned.
 *  3. The promo code and the hidden story it unlocks (the Chicago dance battle). Not built until both exist.
 *  4. unBothrrd: the months it ran, so it can become its own stop on the map (it hangs on Masters' Union for now).
 *  5. Synappses: settled by the resume in this folder (4 Dec 2026), which Ram named the source of truth. A project inside
 *     Newral; the resume lists him as its Co-Founder, leading a 20-member team (Ram, 23 Dec 2026: the team was 12, and the page says 12). Newral's figure is $0 to $6K MRR.
 *     The earlier "5K to 70K users" and "$3K to $10K in 4 months" are not on this resume and are no longer shown.
 *  6. Netflix Fraternity: the month, so it can become its own stop (shown inside the Masters' Union trip for now).
 *  7. Exact months for stops placed by year only: 10+ dance wins, the world dance battle, President of the dance society,
 *     rank 1 coder, the EDST award and the CienaGPT hackathon. Their "min" figures come from the approved map.
 *  8. Super 30 Hacker House: settled by the resume, Jul 2025 to Feb 2026.
 *  9. St. Dominic's School: the map's 91 min assumes the Class 12 result in Apr 2019.
 * 10. TruCost: the resume says Jun to Sep 2026. The months it went live and was sold are not known.
 */

import { FIG } from './figures';

/** Where the page remembers the chosen theme (the main site uses its own key). */
export const THEME_KEY = 'uber-theme';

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
  | 'super30-ships' | 'synappses-lms' | 'synappses-team'
  | 'trucost-launch' | 'trucost-ads'
  | 'unbothrrd-stalls' | 'unbothrrd-store' | 'leetcase-hints' | 'cameo-shelf' | 'cameo-greenr';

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
  trip: TripId;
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
  { id: 'ramjas', type: 'place', name: 'Ramjas College', note: 'Delhi. BSc Physical Sciences', when: '2019-08', at: { x: 343, y: 220 }, tag: { x: 447, y: 300 }, trip: 'ramjas' },
  { id: 'dance-wins', type: 'dot', name: '10 college dance wins', when: '2020-06', monthAssumed: true, at: { x: 700, y: 344 }, trip: 'dance', win: true },
  { id: 'world-battle', type: 'dot', name: 'World dance battle, Top 16', when: '2021-06', monthAssumed: true, at: { x: 330, y: 551 }, trip: 'dance', win: true },
  { id: 'choreography', type: 'dot', name: 'President, Ramjas Dance Society', when: '2021-09', monthAssumed: true, at: { x: 330, y: 696 }, trip: 'dance' },
  { id: 'amity', type: 'place', name: 'Amity University', note: 'Noida. MCA', when: '2022-08', at: { x: 855, y: 700 }, tag: { x: 737, y: 776 }, trip: 'amity' },
  { id: 'rank-1', type: 'dot', name: 'Rank 1 coder of 400+', when: '2023-05', monthAssumed: true, at: { x: 918, y: 330 }, trip: 'amity', win: true },
  { id: 'ingenious', type: 'place', name: 'Ingenious Research Solutions', note: 'Noida. Research intern', when: '2023-06', at: { x: 1100, y: 330 }, tag: { x: 1000, y: 400 }, trip: 'ingenious' },
  { id: 'ciena', type: 'place', name: 'Ciena', note: 'Gurugram. Intern, then engineer', when: '2024-01', at: { x: 1300, y: 334 }, tag: { x: 1326, y: 258 }, trip: 'ciena' },
  { id: 'full-time', type: 'dot', name: 'Full-time engineer', when: '2024-07', at: { x: 1302, y: 620 }, trip: 'ciena' },
  { id: 'edst', type: 'dot', name: 'EDST award, 4 of 14,000', when: '2024-10', monthAssumed: true, at: { x: 1447, y: 620 }, trip: 'ciena', win: true },
  { id: 'cienagpt', type: 'dot', name: 'Top 10, CienaGPT AI hackathon', when: '2024-12', monthAssumed: true, at: { x: 1543, y: 620 }, trip: 'ciena', win: true },
  { id: 'super-30', type: 'place', name: 'Super 30 Hacker House', note: '100xSchool. 1 of 30 builders', when: '2025-07', at: { x: 1604, y: 960 }, tag: { x: 1478, y: 866 }, trip: 'super-30' },
  { id: 'super30-ships', type: 'dot', name: 'Products shipped on nights and weekends', when: '2025-08', monthAssumed: true, at: { x: 1604, y: 960 }, trip: 'super-30', detail: true },
  { id: 'newral', type: 'place', name: 'Newral', note: 'Noida. Engineer, then product', when: '2025-10', at: { x: 1556, y: 960 }, tag: { x: 1658, y: 1040 }, trip: 'newral' },
  { id: 'synappses-lms', type: 'dot', name: 'Synappses, an AI LMS for coaching centres', when: '2025-11', monthAssumed: true, at: { x: 1556, y: 960 }, trip: 'synappses', detail: true },
  { id: 'tech-lead', type: 'dot', name: 'Tech Lead and Employee of the Year', when: '2025-12', at: { x: 1459, y: 960 }, trip: 'newral', win: true },
  { id: 'sortifystays', type: 'dot', name: 'SortifyStays, Product Lead', note: 'Gurugram. PG and hostel discovery', when: '2025-12', at: { x: 1363, y: 960 }, trip: 'sortifystays', detail: true }, // off the story road at Ram's word (23 Dec 2026); kept for its own ride
  { id: 'synappses-team', type: 'dot', name: 'A 12-member team', when: '2026-02', monthAssumed: true, at: { x: 1363, y: 960 }, trip: 'synappses', detail: true },
  { id: 'wingathon', type: 'dot', name: 'YC VibeCon Wingathon winner', when: '2026-04', at: { x: 1267, y: 960 }, trip: 'newral', win: true },
  { id: 'product-manager', type: 'dot', name: 'Product Lead', when: '2026-05', at: { x: 1219, y: 960 }, trip: 'newral' },
  { id: 'trucost', type: 'place', name: 'TruCost', note: 'Ride-hailing app, built and sold', when: '2026-06', at: { x: 1171, y: 960 }, tag: { x: 1312, y: 1076 }, trip: 'trucost' },
  { id: 'trucost-launch', type: 'dot', name: `${FIG.drivers} drivers at launch`, when: '2026-07', monthAssumed: true, at: { x: 1171, y: 960 }, trip: 'trucost', detail: true },
  { id: 'trucost-ads', type: 'dot', name: 'In-cab tablet ads', when: '2026-08', monthAssumed: true, at: { x: 1171, y: 960 }, trip: 'trucost', detail: true },
  { id: 'masters-union', type: 'place', name: 'Masters’ Union', note: 'Gurugram. PGP, now', when: '2026-07', at: { x: 1123, y: 960 }, tag: { x: 880, y: 1060 }, trip: 'masters-union' },
  { id: 'leetcase', type: 'dot', name: 'LeetCase launched', when: '2026-08', at: { x: 1100, y: 886 }, trip: 'leetcase' },
  { id: 'unbothrrd-stalls', type: 'dot', name: 'Pop-up stalls', when: '2026-08', monthAssumed: true, at: { x: 1100, y: 886 }, trip: 'unbothrrd', detail: true },
  { id: 'unbothrrd-store', type: 'dot', name: 'Online storefront', when: '2026-09', monthAssumed: true, at: { x: 1100, y: 886 }, trip: 'unbothrrd', detail: true },
  { id: 'cameo-shelf', type: 'dot', name: 'Cafe shelf space for D2C brands', when: '2026-10', monthAssumed: true, at: { x: 1100, y: 886 }, trip: 'cameo', detail: true },
  { id: 'cameo-greenr', type: 'dot', name: 'Greenr onboarded: 12 cafes, 180 brands', when: '2026-11', monthAssumed: true, at: { x: 1100, y: 886 }, trip: 'cameo', detail: true },
  { id: 'leetcase-hints', type: 'dot', name: 'Hints and a guided solve flow', when: '2026-09', monthAssumed: true, at: { x: 1100, y: 886 }, trip: 'leetcase', detail: true },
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
  'super30-ships': 'Shipped products after work',
  'synappses-lms': 'Product Manager, Synappses',
  'synappses-team': 'Led a 12-member team',
  'trucost-launch': 'Launched on both app stores',
  'trucost-ads': 'Monetised with in-cab ads',
  'unbothrrd-stalls': 'Sold at pop-up stalls',
  'unbothrrd-store': 'Ran the online storefront',
  'cameo-shelf': 'Built Cameo, shelf space in cafes',
  'cameo-greenr': 'Onboarded Greenr',
  'leetcase-hints': 'Shipped a guided solve flow',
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
  trucost: 'Product Owner on contract, for a ride-hailing app.',
  'masters-union': `Built unBothrrd to ${FIG.sales} revenue on a ₹50K budget.`,
  leetcase: 'Took it from a PRD to a live MVP.',
  you: 'Studying at Masters’ Union and building LeetCase.',
  'super30-ships': 'Built on nights and weekends, beside a full-time job.',
  'synappses-lms': 'An AI LMS that takes coaching centres online.',
  'synappses-team': 'Across product, operations and GTM.',
  'trucost-launch': `Hired and led the dev team. ${FIG.drivers} drivers onboarded.`,
  'trucost-ads': 'Ran advertiser outreach and deals for the tablet.',
  'unbothrrd-stalls': 'Tested products and pricing face to face.',
  'unbothrrd-store': 'Iterated creatives on conversion data.',
  'cameo-shelf': 'Brands rent a slot in a cafe; guests try and tap to buy.',
  'cameo-greenr': 'A chain of 12 cafes, with its 180 brands.',
  'leetcase-hints': 'Hints, tested with A/B tests and surveys.',
};
/** The eight places with square pins, plus "You are here". */
export const PLACES = STOPS.filter((s) => s.type !== 'dot');

/* ------------------------------------------------------------------ trips */

export type TripId =
  | 'trucost' | 'newral' | 'ciena' | 'leetcase' | 'unbothrrd' | 'cameo' | 'synappses' | 'sortifystays' | 'super-30' | 'dance'
  | 'st-dominics' | 'ramjas' | 'amity' | 'masters-union' | 'ingenious'
  | 'idle-minutes' | 'story';

export type Pictogram = 'car' | 'chart' | 'building' | 'doc' | 'bag' | 'cap' | 'code' | 'music' | 'bulb' | 'route' | 'pin';

export type Trip = {
  id: TripId;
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

export const TRIPS: Trip[] = [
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
      { title: 'Took the contract as Product Owner', when: 'June 2026' },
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
    // Not in the resume: written from Ram's own account and his screenshot of the Cameo site (23 Dec 2026). He is its Co-Founder.
    id: 'cameo',
    name: 'Cameo',
    sub: 'Cafe shelf space for D2C brands',
    icon: 'bag',
    from: 'you',
    to: 'masters-union', // it has no stop of its own on the map; it starts in Gurugram
    noMinutes: true,
    pickup: 'Co-Founder, 2026',
    blurb: 'Brands rent a shelf slot in a cafe. Guests try the product and tap to buy, and every tap is counted.',
    result: { sub: 'Brands onboarded with Greenr, a chain of 12 cafes', value: '180' },
    proof: { title: 'Greenr, a chain of 12 cafes, onboarded', note: 'They came in for the inventory management tool' },
    did: ['Onboarded Greenr, a chain of 12 cafes, with its 180 brands', 'Greenr came in for the inventory management tool, then collaborated'],
    receipt: [
      { label: 'Cafes', value: '12' },
      { label: 'Brands onboarded', value: '180' },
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
    id: 'idle-minutes',
    name: 'The 20 idle minutes',
    sub: 'What I would build at Uber',
    icon: 'bulb',
    from: 'trucost',
    to: 'you',
    pickup: 'Product Manager, 2026',
    blurb: 'One idea for Uber, grounded in what Ram ran at TruCost: let riders top up their driver’s earnings.',
    did: ['A back-seat tablet shows a short brand survey', 'The rider completes it during the ride', 'Most of the fee goes to that driver, on that trip'],
    receipt: [
      { label: 'Idle time per trip, about', value: '20 min' },
      { label: 'Advertisers quoted, per survey', value: '₹25' },
    ],
    chapter: true,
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

export const trip = (id: TripId): Trip => TRIPS.find((t) => t.id === id)!;
/** Minutes from today to where the trip ends, or null when its dates are not known. */
export function tripMinutes(t: Trip): number | null {
  if (t.noMinutes) return null;
  const end = t.to === 'you' ? t.from : t.to;
  return minutesAway(stop(end).when);
}

/**
 * The stops a full story visits, in the order they happened: the trip's own.
 * The whole road counts every stop, "Ram, today" included, so its story and its ride show the same total.
 */
export const ownStops = (t: Trip): Stop[] => (t.id === 'idle-minutes' ? [] : t.id === 'story' ? STOPS : stopsOf(t.id));
/** Everything filed under one trip, its ride-only stops included, in the order it happened. */
export function stopsOf(id: TripId): Stop[] {
  return ALL_STOPS.filter((x) => x.type !== 'you' && x.trip === id).sort((a, b) => a.when.localeCompare(b.when));
}

/**
 * A destination's route, for the "Route to …" sheet on Home: where that chapter starts, the stops on the way in the
 * order they happened, and the destination itself. Every stop is one of the Journey's own stops, so the count here
 * and the count on the Journey tab come from the same list and cannot disagree.
 * Two chapters also take stops that the Journey files under another trip but that happened there (approved by Ram, 2 Dec 2026):
 * Ramjas takes the three dance stops, and Masters' Union takes the LeetCase launch.
 */
const ROUTE_ALSO: Partial<Record<TripId, StopId[]>> = {
  ramjas: ['dance-wins', 'world-battle', 'choreography'],
  'masters-union': ['leetcase'],
};
export function routeOf(t: Trip): { pickup: Stop | null; stops: Stop[] } {
  const ids = new Set<StopId>(ROUTE_ALSO[t.id] ?? []);
  const all = ALL_STOPS.filter((x) => x.type !== 'you' && (x.trip === t.id || ids.has(x.id))).sort((a, b) => a.when.localeCompare(b.when));
  // the chapter starts at its place (joining it); with no place of its own, at its first stop
  const pickup = all.find((x) => x.type === 'place') ?? all[0] ?? null;
  return { pickup, stops: all.filter((x) => x !== pickup) };
}

/** What a ride passes before it reaches its place, in order: the same stops as the route sheet, less the place itself. */
export function rideEvents(t: Trip): Stop[] {
  const { pickup, stops } = routeOf(t);
  return [...(pickup && pickup.type === 'dot' ? [pickup] : []), ...stops];
}

/** Where the road turns: shown as "Rerouted" in the story ride. The stop named is the first one after the turn. */
export const REROUTES: { before: StopId; text: string }[] = [
  { before: 'amity', text: 'Rerouted: from the stage to software' },
  { before: 'product-manager', text: 'Rerouted: from engineering to product' },
];

/* ------------------------------------------------------------------ the idea for Uber: its assumptions and its sums */

/**
 * The assumptions behind "The 20 idle minutes". All from Ram's answers; none is a measured result.
 * Rupees. The fee is what advertisers quoted Ram at TruCost. The driver's share, the trip, the rides a day,
 * the answer rate and the working days are his illustration.
 */
const IDEA_INPUT = { fee: 25, driver: 15, km: 8, perKm: 15, model: { rides: 20, answerOneIn: 3, days: 26, cabs: 1000 } };
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const oneDp = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/**
 * Every sum on the idea page, worked out once, so the words, the drawings and the tablet cannot disagree.
 * Rounding is said out loud: 20 rides with one rider in three answering is 6.7 surveys, counted as 6 (a part-answered survey pays nothing).
 */
export const IDEA_SUMS = (() => {
  const { fee, driver, km, perKm, model: m } = IDEA_INPUT;
  const fare = km * perKm;
  const exact = m.rides / m.answerOneIn;
  const perDay = Math.floor(exact);
  const keep = fee - driver;
  const fleetSurveys = m.cabs * perDay;
  return {
    fare,
    /** ₹15 on ₹120 is 12.5%, shown as it is. */
    lift: `${oneDp((driver / fare) * 100)}%`,
    perDay,
    rounding: `${m.rides} ÷ ${m.answerOneIn} is ${oneDp(exact)}, rounded down to ${perDay}`,
    keep,
    driverDay: perDay * driver,
    driverMonth: perDay * driver * m.days,
    fleetSurveys,
    fleetDrivers: fleetSurveys * driver,
    fleetKeep: fleetSurveys * keep,
    fleetKeepMonth: `₹${oneDp((fleetSurveys * keep * m.days) / 100000)}L`,
    inr,
  };
})();
const S = IDEA_SUMS;

/* ------------------------------------------------------------------ the teardown (Activity › Upcoming) */

/** "The 20 idle minutes", from the interview with Ram on 20 Nov 2026 (ux-brief.md). `quick` parts show in the Quick ride. */
export const TEARDOWN: { title: string; parts: { heading: string; text: string; quick?: boolean; label?: string }[] } = {
  title: 'The 20 idle minutes: let riders top up their driver’s earnings',
  parts: [
    { heading: 'The problem', text: 'Drivers ask for the destination first, then cancel or ask for extra cash, because the fare often does not justify the distance. Riders feel it as cancellations.', quick: true },
    { heading: 'What I saw', text: 'Drivers work out what a trip is worth before they accept. In Pune, drivers formed groups that refuse app fares and charge more. By my field estimate, a cab driver nets about ₹15 per km, close to a Delhi auto fare.' },
    { heading: 'The insight', text: 'A rider sits idle for about 20 minutes per trip. Brands pay for a city consumer’s focused attention: advertisers quoted me ₹25 per completed survey during TruCost deals.' },
    { heading: 'The idea', text: 'A back-seat tablet from Uber shows a short brand survey. When the rider completes it, most of the fee goes to that driver, on that trip.', quick: true },
    { heading: 'Why it helps', text: 'The driver earns more per trip without the rider paying more, so a low fare is less of a reason to cancel.', quick: true },
    { heading: 'Why me', text: 'I ran in-cab tablet advertising and advertiser deals at TruCost. Drivers there got a share of the ad money, and I saw it motivate them.' },
    { heading: 'An example', label: 'Illustration, not data', text: `An 8 km trip at ₹15 per km is ₹120 for the driver. If ₹15 of a ₹25 survey goes to the driver, that trip pays ${IDEA_SUMS.lift} more. The ₹15 share is my assumption.` },
    { heading: 'Risks I would test', text: 'Not every rider will opt in, so test the opt-in rate and reward the rider too. The tablet asks, never the driver, to avoid pressure and rating damage. The money arrives after the trip while the driver decides before it, so show the driver a likely bonus before they accept.' },
    { heading: 'What exists already', text: 'Uber has run Journey Ads in India since June 2023 and has piloted in-car tablets. The new part is paid surveys with the money going to the driver. I have not confirmed the current status of the tablet pilot.' },
  ],
};

/**
 * The page for "The 20 idle minutes": a back-seat tablet the visitor can try, and what it does to one trip.
 * Every number is from the interview with Ram (ux-brief.md). The split and the trip are his illustration, and say so.
 * The survey questions are samples written for the demo: no real brand, no real data.
 * The chapters (`scenes`) come from Ram's fifteen answers of 23 Nov 2026; his own labels (estimate, draft, illustration) are kept.
 * OWED: TruCost revenue and response rates, the market-sizing sheet with its sources, and photos of the tablet in a cab.
 * NOT SHOWN: the "Uber policy" risk from his answers. It belonged to the independent version, and Uber runs this one.
 */
export const IDEA = {
  /** The idea is a narrated film beside the phone. The phone holds its controls. */
  film: {
    playing: 'Playing beside the phone',
    paused: 'Paused',
    ended: 'Finished',
    play: 'Play',
    pause: 'Pause',
    restart: 'Restart',
    replay: 'Play again',
    watch: 'Watch the idea, with sound',
    one: 'One film, 2 minutes, with captions',
    note: 'Narrated by an AI voice. Every number is an estimate or an illustration, and says so.',
  },
  kicker: 'A concept by Ram. Not an Uber programme.',
  title: 'The 20 idle minutes',
  line: 'Let riders top up their driver’s earnings.',
  pitch: 'A driver programme I would build at Uber. A back-seat tablet from Uber shows a short brand survey. When the rider completes it, most of the fee goes to that driver, on that trip.',
  /** Rupees. The fee is what advertisers quoted Ram at TruCost. The driver's share and the trip are his illustration. */
  fee: IDEA_INPUT.fee,
  driver: IDEA_INPUT.driver,
  km: IDEA_INPUT.km,
  perKm: IDEA_INPUT.perKm,
  notes: {
    fee: 'Quoted to me by advertisers, per completed survey, during TruCost deals',
    driver: 'The driver’s share. My assumption',
    fare: 'By my field estimate, a cab driver nets about ₹15 per km',
    label: 'Illustration, not data',
  },
  tablet: {
    brand: 'Sample survey',
    ask: 'Your driver earns more if you answer 3 quick questions.',
    start: 'Start',
    skip: 'No thanks',
    skipped: 'No problem. Enjoy the ride.',
    done: 'Thank you.',
    again: 'Try it again',
    questions: [
      { q: 'How often do you order food online?', a: ['Most days', 'Weekly', 'Rarely'] },
      { q: 'What matters most when you pick a snack?', a: ['Taste', 'Price', 'Health'] },
      { q: 'Would you try a new brand at half price?', a: ['Yes', 'Maybe', 'No'] },
    ],
  },
  evidence: { caption: 'TruCost, where I ran in-cab tablet advertising. Drivers there got a share of the ad money.' },
  /**
   * Who runs it and keeps the rest of the fee. Ram, 23 Nov 2026: this is a programme Uber should run for its drivers, not an independent venture.
   * His fifteen answers were written for Paradox (his venture); the numbers are kept, with Uber in Paradox's place.
   */
  venture: 'Uber',
  /**
   * The assumptions behind the driver's month and the 1,000 cabs. All from Ram's answers; none is a measured result.
   * The sums are done in IdeaGraphics.tsx from these, with one day count for both, so the page cannot disagree with itself.
   */
  model: IDEA_INPUT.model,
  /** The chapters of the page, one graphic each. `id` picks the graphic in IdeaGraphics.tsx. */
  scenes: [
    {
      id: 'idle',
      tab: 'Idle time',
      title: 'A rider sits idle for about 20 minutes.',
      text: 'Drivers cancel or ask for extra cash when the fare does not justify the distance. On the same trip, the rider in the back seat has about 20 free minutes, and brands pay for that attention.',
      note: 'Survey length and the limit of two a ride are my estimates.',
    },
    {
      id: 'tablet',
      tab: 'The tablet',
      title: 'A tablet in the back seat. Try it.',
      text: 'It greets the rider by name, shows the trip, and offers a paid brand survey or an ad. The rider can mute it or switch it off. Answer the survey and watch the driver’s trip change.',
      note: 'Sample questions, no real brand. The TruCost app already greets riders by name and shows ads.',
    },
    {
      id: 'split',
      tab: 'The money',
      title: `One survey pays ${inr(IDEA_INPUT.fee)}. The driver gets ${inr(IDEA_INPUT.driver)}.`,
      text: `The brand pays for each completed survey. ${inr(IDEA_INPUT.driver)} goes to that driver, on that trip, and ${inr(S.keep)} stays with Uber. On an ${IDEA_INPUT.km} km trip that is ${S.lift} more for the driver (${inr(IDEA_INPUT.driver)} on ${inr(S.fare)}), and the rider pays nothing extra.`,
      note: '₹25 was quoted to me by advertisers during TruCost deals. The split is my assumption. A driver I interviewed was keen even at ₹10.',
    },
    {
      id: 'month',
      tab: 'A driver’s month',
      title: `About ${inr(S.driverMonth)} more a month for one driver.`,
      text: `${IDEA_INPUT.model.rides} rides a day. If one rider in three answers, that is about ${S.perDay} surveys a day at ${inr(IDEA_INPUT.driver)}, over ${IDEA_INPUT.model.days} working days. The driver pays a one-time setup fee of ₹500 to ₹1,000, and Uber installs the tablet.`,
      note: `Illustration, not a measured result. Rounding: ${S.rounding}. The setup fee range comes from driver interviews. A tablet costs about ₹6,000 to ₹8,000 (estimate).`,
    },
    {
      id: 'scale',
      tab: '1,000 cabs',
      title: `At ${IDEA_INPUT.model.cabs.toLocaleString('en-IN')} cabs: about ${S.fleetSurveys.toLocaleString('en-IN')} surveys a day.`,
      text: `The same assumptions across ${IDEA_INPUT.model.cabs.toLocaleString('en-IN')} cabs. Drivers share ${inr(S.fleetDrivers)} a day, and Uber keeps ${inr(S.fleetKeep)}, about ${S.fleetKeepMonth} a month from surveys alone. Ads are on top: my target is ₹5,000 to ₹5,500 per cab per month.`,
      note: 'Illustration, not data. The ad figure is a target from my Phase 1 research, not revenue.',
    },
    {
      id: 'pilot',
      tab: 'The pilot',
      title: 'First, 20 to 30 cabs in Gurugram.',
      text: 'Four to six weeks with the most active drivers: 15 or more trips a day, rated 4.7 or higher. It has worked if 30% of riders answer, one brand orders again, and the drivers stay on.',
      note: 'A draft plan.',
    },
    {
      id: 'risks',
      tab: 'Risks',
      title: 'What could go wrong, and my answer.',
      text: 'Four risks to design for from the first day.',
      note: '',
    },
  ] as { id: IdeaSceneId; tab: string; title: string; text: string; note: string }[],
  /** What the tablet shows. Games and offers come later, so they are not listed. */
  onTablet: ['Greets the rider by name', 'Shows the trip', 'Paid brand surveys', 'Brand ads'],
  optOut: 'The rider can mute it or switch it off, any time',
  /** Product proof only. Ram has not supplied revenue or response rates, so none are shown. */
  proof: [`${FIG.drivers} drivers onboarded at TruCost`, 'Rider app live on the Play Store', 'Tablet app tied to each driver’s ID'],
  firstDrivers: ['15+ trips a day', 'Rated 4.7+', 'The most active first'],
  success: ['30%+ of riders answer', 'One brand orders again', 'Drivers stay on'],
  risks: [
    { icon: 'bell', solid: false, risk: 'Riders find it annoying', answer: 'They can mute the screen or switch it off.' },
    { icon: 'car', solid: true, risk: 'It distracts the driver', answer: 'The screen faces the rider only. The driver never touches it while driving.' },
    { icon: 'person', solid: false, risk: 'Privacy', answer: 'Survey answers are anonymised.' },
    { icon: 'box', solid: true, risk: 'A tablet is stolen or damaged', answer: 'The setup fee covers part of the cost.' },
  ],
  /** Filled from Ram's research when he sends it. */
  research: [] as { value: string; label: string; source: string }[],
};
export type IdeaSceneId = 'idle' | 'tablet' | 'split' | 'month' | 'scale' | 'pilot' | 'risks';

/* ------------------------------------------------------------------ the page around the phone */

export const TRIBUTE = 'A fan-made portfolio. Not affiliated with Uber.';
export const TRIBUTE_LONG = 'A fan-made portfolio by Ram Bhardwaj. Not affiliated with Uber.';

export const BILLBOARD = {
  wordmark: 'Ram',
  statuses: ['Ram accepted your request'],
  /** Ram's own line, back at his request on 24 Nov 2026. Who, what and the proof number follow in the lines under it. */
  headline: { before: 'Your product manager is', badge: '2 min', after: 'away.' },
  pitch: `I’m Ram Bhardwaj. I built and sold a ride-hailing app, onboarded ${FIG.drivers} drivers at TruCost, and before that I was a PM at Newral.`,
  proof: { value: FIG.drivers, label: 'drivers onboarded at TruCost' },
  /** The four things a visitor can reach in one tap, with no ride in between. */
  caseStudy: 'See the TruCost case study',
  proposal: 'How I think: my Uber proposal',
  /** Who Ram is, in one line under the headline: a hiring manager reads this before anything else. Numbers come from HERO_FACTS. */
  who: 'Product Manager.',
  resume: 'Resume',
  /** "Reserve Ram" is the page's name for getting in touch; on the first screen it says how. */
  contact: 'Reserve Ram by email',
  ride: 'Or take the ride',
  start: 'Start the ride',
  reserve: 'Reserve Ram',
  chooseTitle: 'Choose a Ram',
};

export const STAGE = {
  status: 'Ram accepted your request',
  headline: 'Ride through my journey with Uber.',
  body: 'This phone is my portfolio. Tap anything in it. Every screen is a part of my story.',
  nowShowing: 'Now showing from the phone',
  /** How the page works, in three steps, shown beside the phone before anything is tapped. Words only: nothing here is pressed. */
  howTitle: 'How this works',
  how: [
    { title: 'Tap a logo in the phone', text: 'A company, a college or a project.' },
    { title: 'The car drives there', text: 'On this side, past my stops on the walls.' },
    { title: 'Read what I did there', text: 'Then reserve me from the phone.' },
  ],
  cue: 'Tap any logo in the phone to ride there',
  boardOpen: 'Open in the phone',
  boardTitle: 'Case studies',
  boardAll: 'All work',
  saidTitle: 'From my LinkedIn recommendations',
  /** The two ends of the little road drawn above the steps. */
  road: ['This phone', 'My work'],
  driver: 'Your driver. Product Manager',
};

/* ------------------------------------------------------------------ personas: "Choose a Ram" and "Riding with" */

export type PersonaId = 'pm' | 'engineer' | 'founder' | 'dancer';

export type Persona = {
  id: PersonaId;
  /** In the phone: the switch at the top of Home and the "Riding with" sheet. */
  label: string;
  proof: string;
  icon: Pictogram;
  /** On the Billboard strip. The names differ from the phone's on the approved artboards. */
  card: { name: string; time: string; line: string };
  /** The recent place on Home, and the tiles moved to the front of "For you". */
  lead: TripId;
  first: TripId[];
};

export const PERSONAS: Persona[] = [
  { id: 'pm', label: 'Ram, Product Manager', proof: 'Newral, TruCost, LeetCase', icon: 'chart', card: { name: 'Ram PM', time: '2 min', line: `Scaled Newral from ${FIG.mrr} MRR` }, lead: 'ciena', first: [] },
  { id: 'engineer', label: 'Ram, Engineer', proof: 'Ciena, Super 30, rank 1 coder', icon: 'code', card: { name: 'Ram Engineer', time: '2 min', line: `Built TruCost for iOS and Android; ${FIG.drivers} drivers onboarded` }, lead: 'ciena', first: ['ciena', 'super-30'] },
  { id: 'founder', label: 'Ram, Founder', proof: 'unBothrrd, LeetCase', icon: 'bag', card: { name: 'Ram Growth', time: '2 min', line: `Built a D2C brand to ${FIG.sales} in revenue` }, lead: 'unbothrrd', first: ['unbothrrd', 'leetcase'] },
  { id: 'dancer', label: 'Ram, Dancer', proof: 'India at a world final', icon: 'music', card: { name: 'Ram Performer', time: '2 min', line: 'Represented India at a world dance battle' }, lead: 'dance', first: ['dance'] },
];

/* ------------------------------------------------------------------ Home */

/** "Projects and experience": seven tiles. `badge` is the red result badge. */
/** Ram's order, 24 Nov 2026: where he worked on the first row, where he studied on the second. Projects live under Shipped. */
export const TILES: { trip: TripId; badge?: string; label?: string }[] = [
  { trip: 'trucost', badge: `Sold ${FIG.sold}` },
  { trip: 'newral', badge: `${FIG.mrr}` },
  { trip: 'ciena' },
  // the full name is three lines under a tile: Ram asked for the first word only
  { trip: 'ingenious', label: 'Ingenious' },
  { trip: 'masters-union' },
  { trip: 'amity' },
  { trip: 'ramjas' },
  { trip: 'st-dominics' },
];

export const HOME = {
  where: 'Where to?',
  reserve: 'Reserve',
  forYou: 'Experience and Institutes',
  elevate: 'Elevate your team',
  cards: ['idle-minutes', 'story'] as TripId[],
  availability: 'Open to PM roles',
  tabs: { ram: 'Ram', shipped: 'Projects', journey: 'Journey' },
};

/** The Shipped tab: products Ram built or led, newest first. */
/** Synappses is not a row of its own: it was a project inside Newral, and is told there. */
// Ram's list (5 Dec 2026): the projects he founded. TruCost and Newral are jobs, and live on the home screen.
// SortifyStays was taken off this list, and off the story road, at Ram's word (23 Dec 2026)
export const SHIPPED: TripId[] = ['leetcase', 'unbothrrd', 'cameo', 'synappses'];
/** The live site of a project, as on the main portfolio (lib/data.ts). SortifyStays has no public link yet. */
export const PROJECT_SITE: Partial<Record<TripId, { label: string; href: string }>> = {
  leetcase: { label: 'leetcase.rambhardwaj.in', href: 'https://leetcase.rambhardwaj.in/' },
  unbothrrd: { label: 'unbothrrd.shop', href: 'https://unbothrrd.shop/' },
  cameo: { label: 'cameo-mu.vercel.app', href: 'https://cameo-mu.vercel.app/' },
  synappses: { label: 'synappses.in', href: 'https://synappses.in/' },
};

/* ------------------------------------------------------------------ the guide on the phone */

/**
 * A first-time visitor is shown where to tap, one thing at a time, on the phone's Home. `at` names the part it points to.
 * It ends when they finish it, skip it, or tap anything themselves, and it can be played again from About.
 */
export const GUIDE = {
  title: 'How this app works',
  next: 'Next',
  done: 'Got it',
  skip: 'Skip tutorial',
  again: { title: 'How this app works', line: 'Play the guide again' },
  steps: [
    { at: 'tiles', title: 'Tap any logo to start', text: 'Try Ciena. The car drives there, then shows what I did.' },
    { at: 'where', title: 'Or search for a place', text: 'Every company, college and win, in one list.' },
    { at: 'cards', title: 'See my idea for Uber', text: 'Open it and try the back-seat tablet yourself.' },
    { at: 'tabs', title: 'More in these tabs', text: 'Services, Experience and About Ram.' },
  ],
  /** The tutorial keeps going through a ride: one card for each moment of it. `{name}` is the destination. */
  kicker: 'Tutorial',
  end: 'End tutorial',
  ride: {
    finding: { title: 'Finding your driver', text: 'This takes a few seconds. Nothing to tap yet.' },
    start: { title: 'Tap Start the ride', text: 'The car then drives to {name}.' },
    driving: { title: 'The car is on its way', text: 'Drag the map to look around. A card opens when it arrives.' },
    arrived: { title: 'Now go back Home', text: 'Tap the home button, top right, to explore more.' },
    card: 'Tutorial: read this, then press Done to go back to the phone.',
  },
};

/* ------------------------------------------------------------------ Search */

export const SEARCH = {
  title: 'Plan your ride',
  chips: ['From today', 'For Uber'],
  from: `Ram, ${NOW_LABEL}`,
  placeholder: 'Where to?',
  /** Shown once the two ends are swapped, so the ride ends at Ram today. */
  placeholderFrom: 'Where from?',
  shortcuts: { experience: 'Experience', wins: 'Wins' },
  /** The companies listed under "Experience". */
  experience: ['trucost', 'newral', 'ciena'] as TripId[],
  empty: 'No place by that name on Ram’s map.',
};

/* ------------------------------------------------------------------ ride flow */

export const RIDE = {
  choose: 'Choose a trip',
  quick: { name: 'Quick ride', time: '30 sec', line: '30 seconds. The headline numbers', badge: 'Faster' },
  full: { name: 'Full story', time: '2 min', line: '2 minutes. Problem, work, results', badge: 'Recommended' },
  free: 'Free. It costs only your time',
  requested: 'Ride requested',
  finding: 'Finding your experience',
  freeRide: 'Free ride',
  details: 'Trip details',
  result: 'The result',
  share: 'Share trip with a colleague',
  back: 'Back to the map',
  reserve: 'Reserve Ram',
  /** Shown wherever a ride is being requested or driven: the ride is a skin, never a gate. */
  skip: 'Skip the ride',
  /** The sheet a Home logo opens before any ride: the chapter as a route. `{name}` is the destination, `{n}` a number. */
  owedPhoto: 'Photo yet to be uploaded',
  route: { title: 'Route to {name}', pickup: 'Pickup', drop: 'Drop', direct: 'Direct route', one: '1 stop on the way', many: '{n} stops on the way', open: 'Open {name}', details: 'Skip the ride, show the details', back: 'Back to Home' },
  /** Once the ride is confirmed, the car waits for this button. `{name}` is the destination. */
  start: 'Start the ride',
  ready: { line: 'Ram is at the pickup point. Tap Start the ride to go to {name}.', panel: 'Press Start the ride in the phone.' },
  /** In the phone while the car is on the road. */
  // the last moments of a ride say so, as a ride app does (Ram chose this line, 7 Dec 2026)
  arriving: { kicker: 'Arriving now', title: 'Arriving at {name}', toast: 'Arriving now at {name}' },
  // a number Ram multiplied, shown the way a ride app shows a surge multiplier. Only multipliers on his resume are used
  surge: 'Surge',
  onWay: { kicker: 'On the way', title: 'Driving to {name}', line: 'Drag the map to look around. Pinch or scroll to zoom.' },
  /** Milliseconds on the "Finding your experience" screen: the first time, and after that. Skipped for reduced motion. */
  findingMs: { first: 1000, later: 450 },
  /** A ride request, the way a ride app plays it before the car moves. `{name}` is the destination. */
  steps: [
    { short: 'Ride requested', title: 'Ride requested', line: 'Finding product managers nearby', ms: 1000 },
    { short: 'Locating your driver', title: 'Locating your driver', line: 'Connecting you with Ram', ms: 900 },
    { short: 'Ride confirmed', title: 'Pick-up in 2 min', line: 'Ram is on the way to {name}', ms: 1500 },
    // the driver pulls up, and only then is there a button to start (Ram, 7 Dec 2026)
    { short: 'Driver arrived', title: 'Your driver has arrived', line: 'Ram is at the pickup point', ms: 1200 },
  ],
  /** The step at which the ride is confirmed and the driver's card comes up. */
  confirmedAt: 2,
  arrivedRow: 'Ram is here',
  /** The blue row and the driver card once the ride is confirmed. No rating and no number plate: nothing is made up. */
  fare: { label: 'Your fare', value: 'Free' },
  driver: { name: 'Ram Bhardwaj', role: 'Your driver' },
};

/* ------------------------------------------------------------------ Services */

/**
 * What Ram is good at, shown beside the phone on Services: his seven words (23 Dec 2026), each with one proof.
 * Every proof is a line of the resume; UI has no number there, so it points at the LeetCase flow he shipped.
 */
export const SKILLS: { name: string; value: string; line: string }[] = [
  { name: 'Product', value: FIG.mrr, line: 'MRR at Newral, as Product Lead' },
  { name: 'UI', value: 'LeetCase', line: 'Hints and a guided solve flow, shaped by A/B tests and surveys' },
  { name: 'Strategy', value: 'GTM and pricing', line: 'Structured at Newral, and fares and offers designed at TruCost' },
  { name: 'Growth', value: '2x engagement', line: 'and 25% more platform traffic at Newral' },
  { name: 'AI', value: '90+ hours', line: 'of manual work saved a month with custom AI agents' },
  { name: 'Tech', value: 'Rank 1 of 400+', line: 'coders in the MCA batch at Amity' },
  { name: 'Monetisation', value: 'In-cab tablet ads', line: 'and pricing strategy at TruCost' },
  { name: 'Leadership', value: `${FIG.team}-member team`, line: 'led across functions at Newral' },
  { name: '0 to 1', value: 'TruCost, LeetCase', line: 'Taken from a first PRD to a live product' },
  { name: 'Data', value: '3 tool decisions', line: 'guided by Power BI dashboards on app usage at Ciena' },
  { name: 'D2C', value: FIG.sales, line: 'revenue in 2 months at unBothrrd, on a ₹50K budget' },
  { name: 'Operations', value: '$30K+ a year', line: 'of software spend cut at Ciena, with 35% fewer SLA breaches' },
  { name: 'Customers', value: 'CSAT up 21%', line: 'with an automated customer feedback system at Newral' },
  { name: 'Collaboration', value: '4 of 14,000', line: 'Customer’s First award at Ciena' },
];

export const SERVICES = {
  title: 'Services',
  book: 'Book Ram for',
  main: [
    { name: '0 to 1 launches', line: 'TruCost, LeetCase', icon: 'car', trip: 'trucost' },
    { name: 'GTM and Growth', line: `Newral, ${FIG.mrr} MRR`, icon: 'chart', trip: 'newral' },
    { name: 'Pricing and Monetisation', line: 'Fares and offers at TruCost', icon: 'bag', trip: 'trucost' },
    { name: 'Growth', line: 'Engagement doubled, traffic up 25% at Newral', icon: 'doc', trip: 'newral' },
  ] as { name: string; line: string; icon: Pictogram; trip: TripId }[],
  also: 'Also on board',
  more: [
    { name: 'iOS and Android', icon: 'code', trip: 'trucost' },
    { name: 'SOPs and process', icon: 'building', trip: 'ciena' },
    { name: 'Mentoring', icon: 'cap', trip: 'super-30' },
    { name: 'Stage and pitch', icon: 'music', trip: 'dance' },
  ] as { name: string; icon: Pictogram; trip: TripId }[],
};

/* ------------------------------------------------------------------ Activity */

export const ACTIVITY = {
  title: 'Experience',
  upcoming: 'Upcoming',
  past: 'Past',
  again: 'Ride again',
  upcomingTrip: 'idle-minutes' as TripId,
  /** Past trips, newest first. */
  pastTrips: ['leetcase', 'trucost', 'newral', 'ciena'] as TripId[],
  filters: {
    category: { label: 'Category', options: ['All', 'Products', 'Companies'] },
    role: { label: 'Role', options: ['All', 'Founder', 'Product', 'Engineer'] },
  },
  /** Which filter values each past trip answers to. */
  tags: {
    leetcase: ['Products', 'Founder', 'Product'],
    trucost: ['Products', 'Product'],
    newral: ['Companies', 'Product', 'Engineer'],
    ciena: ['Companies', 'Engineer'],
  } as Partial<Record<TripId, string[]>>,
  none: 'No trips match these filters.',
};

/* ------------------------------------------------------------------ Inbox */

export type Message = {
  from: string;
  when: string;
  text: string;
  /** For a recommendation: who the writer is, and how they worked with Ram, as LinkedIn states it. */
  who?: string;
  /** The writer's LinkedIn photo, cropped from the screenshot Ram supplied. */
  face?: string;
  /** Ram's own screenshot of this recommendation as LinkedIn shows it. When set, the panel beside the phone shows it in place of a typeset quote. */
  card?: string;
};

/**
 * Ram's own note, then the recommendations on his LinkedIn profile, which he supplied as screenshots on 4 Dec 2026.
 * Each one is word for word as written there, with its writer's name, headline, date and working relationship.
 * Never fill a quote with invented words, and never tidy the wording of a real one.
 * Yash's LinkedIn headline is a tagline, not a job title, so only his relationship to Ram is shown.
 */
export const INBOX: Message[] = [
  { from: 'Ram', when: 'Now', text: 'Hi Uber. I built and sold a ride-hailing app. I would like to build yours next.' },
  {
    from: 'Nishant Puri',
    face: '/images/people/nishant-puri.png',
    card: '/images/reviews/nishant-puri.png',
    who: 'Director of Security at Ciena. Senior to Ram, not his manager',
    when: 'Jul 2026',
    text: 'Ram is exceptionally talented individual who brings unparalleled energy and innovation to the table. He helped us build a unique solution integrating multiple internal tools working in silos, which helped in reducing our turn around times and made our processes more efficient.',
  },
  {
    from: 'Sahiljeet Singh Kalsi',
    face: '/images/people/sahiljeet-singh-kalsi.png',
    card: '/images/reviews/sahiljeet-singh-kalsi.png',
    who: 'Product Engineer at EyeSetu. Reported to Ram directly',
    when: 'Jul 2026',
    text: 'Ram Bhardwaj is one of the most exceptional people I’ve had the privilege of working with. He has a creative mind, a passion for exploring new ideas, and an eagerness to learn. He has been an incredible mentor who taught me so much about technology and work, and someone I could always rely on.',
  },
  {
    from: 'Yash Rajan Shukla',
    face: '/images/people/yash-rajan-shukla.png',
    card: '/images/reviews/yash-rajan-shukla.png',
    who: 'Managed Ram directly',
    when: 'Jul 2026',
    text: '“isse badhiya hire nahi ho sakta”. He loves what he do, dedicates his whole heart wherever he goes whatever does whether it’s coding, marketing or management. absolutely amazing guy',
  },
];
/** The recommendations alone: everything in the Inbox that Ram did not write. */
export const RECOMMENDATIONS = INBOX.filter((m) => m.who);
export const INBOX_SOURCE = 'Recommendations from LinkedIn, word for word';

/* ------------------------------------------------------------------ Account */

export const ACCOUNT = {
  name: 'Ram Bhardwaj',
  status: 'Open to PM roles',
  chapters: { title: 'Chapters explored' },
  dance: { title: 'The dance side', line: 'Represented India at a world final in Chicago', trip: 'dance' as TripId },
  /**
   * OWED 2: three short parts, in Ram's own words. A part with no text is not shown, and with none written
   * the whole card stays off the page (see LOST_READY).
   * Written from Ram's own account (23 Dec 2026). He gave no lesson, only what he did next, so the third part says that.
   */
  lost: {
    title: 'Lost and found',
    line: 'What did not work, and what I did next',
    parts: [
      { heading: 'What did not work', text: 'Dance as a career. I went all in: I trained hard, won 13 inter-college competitions, and represented India at Footworkology in Chicago as a World Top 16 finalist.' },
      { heading: 'Why', text: 'Making money from dance was tough, and it was never my end goal.' },
      { heading: 'What I did next', text: 'I shifted to engineering.' },
    ],
  },
  appearance: 'Appearance',
  mainSite: { title: 'Open the main site', line: 'rambhardwaj.in, the full portfolio' },
  miniRam: { title: 'Ask Mini Ram', line: 'An AI that answers from Ram’s portfolio' },
  share: { title: 'Share this page', line: 'Send it to a colleague' },
};

/** "Lost and found" is on the page only once Ram has written it. */
export const LOST_PARTS = ACCOUNT.lost.parts.filter((p) => p.text.trim());
export const LOST_READY = LOST_PARTS.length > 0;

/** The trips counted by "Chapters explored". */
export const CHAPTERS = TRIPS.filter((t) => t.chapter).map((t) => t.id);

/* ------------------------------------------------------------------ Reserve Ram */

export const RESERVE = {
  title: 'Reserve Ram',
  line: 'Open to Product Manager roles. He replies fastest by email.',
  email: 'Email Ram',
  linkedin: 'Message on LinkedIn',
  resume: 'Download the resume (PDF)',
  copy: 'Copy',
  copied: 'Copied',
  subject: 'Reserve Ram: Product Manager at Uber',
  /** Ready-made messages, sent with one tap as a ride app's pickup messages are: each starts an email to Ram with that subject. */
  quickTitle: 'One-tap messages',
  quick: ['Let’s talk this week', 'Send me your resume', 'Tell me more about TruCost'],
  /**
   * Ram's Google Calendar appointment schedule (he gave the link, 7 Dec 2026). `embed` is the same page in the form
   * Google gives for framing. The slots and the booking are Google's: nothing about his hours is written here.
   */
  meet: {
    title: 'Schedule a meet',
    button: 'Schedule a meet',
    open: 'Open in Google Calendar',
    frame: 'Book a time on Ram’s calendar',
    url: 'https://calendar.app.google/ZxsHTbQkoPmkYr6r5',
    embed: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ3P_E5IO4UCKu9WGEih9iNRn91EhPrSW7FXfwVtCXMaw4X8Lb7J82upsK3UU1zb1zrb5FmmVsFm?gv=true',
  },
};

/* ------------------------------------------------------------------ the panel beside the phone */

/** One colour per trip, taken from the pictogram colours on the artboards. Used beside the phone, never inside it. */
export const ACCENT: Record<TripId, string> = {
  ingenious: '#14B8A6',
  trucost: '#FFC043',
  newral: '#276EF1',
  ciena: '#7DE2A0',
  leetcase: '#0E8345',
  unbothrrd: '#FF7A45',
  cameo: '#3B6FD4',
  synappses: '#276EF1',
  sortifystays: '#F59E0B',
  'super-30': '#7DE2A0',
  dance: '#B46BFF',
  'st-dominics': '#FFC043',
  ramjas: '#B46BFF',
  amity: '#7DE2A0',
  'masters-union': '#FF7A45',
  'idle-minutes': '#FFC043',
  story: '#276EF1',
};

/** Road and area names on the big map (from the approved map artboard). */
export const ROAD_NAMES: { name: string; x: number; y: number; turn?: number }[] = [
  { name: 'Intercity Highway', x: 470, y: 196 },
  { name: 'Footwork Street', x: 304, y: 600, turn: -90 },
  { name: 'Pivot Flyover', x: 560, y: 676 },
  { name: 'Day-0 Road', x: 1080, y: 306 },
  { name: 'Award Row', x: 1520, y: 596 },
  { name: 'Switch Lane', x: 1646, y: 760, turn: 90 },
  { name: 'Zero-to-One Expressway', x: 1440, y: 1000 },
];
export const AREA_NAMES: { name: string; x: number; y: number }[] = [
  { name: 'OLD TOWN', x: 150, y: 330 },
  { name: 'STAGE LANE', x: 400, y: 612 },
  { name: 'CODE QUARTER', x: 600, y: 1100 },
  { name: 'ENTERPRISE ROW', x: 960, y: 470 },
  { name: 'PRODUCT DISTRICT', x: 1350, y: 1150 },
];

/**
 * What each phone screen stands for, shown beside the phone: the Uber feature, and what it means here.
 * Wording follows the mapping bank in ux-brief.md.
 */
export type ScreenKey = 'home' | 'shipped' | 'journey' | 'search' | 'choose' | 'finding' | 'details' | 'services' | 'activity' | 'account' | 'inbox' | 'switch' | 'reserve' | 'lost' | 'idea';
export const EXPLAIN: Record<ScreenKey, { title: string; uber: string; here: string }> = {
  home: { title: 'Home', uber: '“Where to?” and your recent places', here: 'Where do you want to take Ram? The tiles are the places he has already been.' },
  shipped: { title: 'Projects', uber: 'The second tab of the home screen', here: 'Projects Ram founded, co-founded or led. Tap one: the car drives there, then shows what he did.' },
  journey: { title: 'Journey', uber: 'The map, with pickup and drop-off', here: 'One road from Mathura to today. Pick two places and the stops between them appear.' },
  search: { title: 'Plan your ride', uber: 'Search, with saved and recent places', here: 'Every place on Ram’s map, nearest first. One minute away is one month ago.' },
  choose: { title: 'Choose a trip', uber: 'Choose a ride', here: 'How to get there: the headline numbers in a quick ride and, for most rides, the full story too.' },
  finding: { title: 'Ride requested', uber: 'Finding your ride', here: 'Finding your experience. Ram is already on the way.' },
  details: { title: 'Trip details', uber: 'Fare breakdown and receipt', here: 'What the work was, and what it returned.' },
  services: { title: 'Services', uber: 'The services grid', here: 'What Ram is good at: product, UI, strategy, growth, AI, tech and collaboration.' },
  activity: { title: 'Experience', uber: 'Activity: past and upcoming trips', here: 'Every place Ram has worked, newest first, with the dates. The upcoming trip is what he would build at Uber.' },
  account: { title: 'About Ram', uber: 'Account: your profile', here: 'The person behind the app, in three sides: engineering, dance and management.' },
  inbox: { title: 'LinkedIn reviews', uber: 'Messages and compliments', here: 'What people Ram worked with wrote about him on LinkedIn.' },
  switch: { title: 'Riding with', uber: 'Switching the rider profile', here: 'Same person, a different vehicle. Each one comes with its own proof.' },
  reserve: { title: 'Reserve Ram', uber: 'Reserve a ride for later', here: 'The one action that counts: send Ram a message.' },
  lost: { title: 'Lost and found', uber: 'Lost and found', here: 'What did not work, and what he did next.' },
  idea: { title: 'The 20 idle minutes', uber: 'Nothing yet. This is a proposal', here: 'Ram’s idea for Uber. Try the back-seat tablet, and watch what it does to the driver’s trip.' },
};

/** Three proofs on the panel before anything is tapped. Each opens its trip. */
export const HERO_FACTS: { trip: TripId; value: string; label: string }[] = [
  { trip: 'trucost', value: `${FIG.sold}`, label: 'TruCost, built and sold' },
  { trip: 'newral', value: `${FIG.mrrTo}`, label: `Newral MRR, up from ${FIG.mrrFrom}` },
  { trip: 'ciena', value: '4 of 14,000', label: 'Ciena, annual award' },
];

/* ------------------------------------------------------------------ Experience (the third tab) */

export type Job = {
  company: string;
  /** One line on what the place is. */
  what: string;
  icon: Pictogram;
  /** The company's own logo, from public/images/logos. Without one, the pictogram is shown. */
  logo?: string;
  /** The trip this job opens, if it has one on the map. */
  trip?: TripId;
  /** Roles held there, newest first, with their dates as shown. */
  roles: { title: string; when: string }[];
  /** The headline result, where there is a sourced one. */
  result?: string;
  /** Not a full-time role: drawn as a branch off the line, not a stop on it. */
  branch?: boolean;
};

/**
 * Every place Ram has worked, newest first. Titles and dates are from the resume data in lib/data.ts;
 * Synappses is not listed here: it was a product inside Newral, and Ram wants it shown under Shipped only.
 */
export const EXPERIENCE: Job[] = [
  { company: 'TruCost', what: 'Ride-hailing app with an in-cab tablet', icon: 'car', logo: '/images/logos/trucost.webp', trip: 'trucost', roles: [{ title: 'Product Owner, on contract', when: 'Jun 2026 to Sep 2026' }], result: `${FIG.drivers} drivers onboarded, sold for ${FIG.sold}` },
  {
    company: 'Newral',
    what: 'Product studio behind Synappses, Noida',
    icon: 'chart',
    logo: '/images/logos/newral.webp',
    trip: 'newral',
    roles: [
      // the resume gives one span for Newral, not a date for each role
      { title: 'Software Engineer, Tech Lead, Product Lead', when: 'Oct 2025 to May 2026' },
    ],
    result: `${FIG.mrr} MRR, cloud costs down 50%`,
  },
  { company: '100xSchool, Super 30', what: 'Hacker House funded by YC', icon: 'code', logo: '/images/logos/100xschool.webp', trip: 'super-30', branch: true, roles: [{ title: 'Hacker House builder', when: 'Jul 2025 to Feb 2026' }], result: '1 of 30 builders nationwide' },
  {
    company: 'Ciena',
    what: 'NYSE-listed networking company, Gurugram',
    icon: 'building',
    logo: '/images/logos/ciena.webp',
    trip: 'ciena',
    roles: [
      { title: 'IT Applications Analyst', when: 'Jul 2024 to Oct 2025' },
      { title: 'IT/Ops Intern', when: 'Jan 2024 to Jun 2024' },
    ],
    result: '4 of 14,000 won the annual award',
  },
  { company: 'Ingenious Research Solutions', what: 'Research internship, Noida', icon: 'doc', logo: '/images/logos/ingenious.webp', trip: 'ingenious', roles: [{ title: 'Research Intern, on an ISRO blockchain project', when: 'Jun 2023 to Jul 2023' }] },
];

/* ------------------------------------------------------------------ About Ram (the Account tab) */

export type FacetId = 'engineering' | 'dance' | 'management';

/**
 * Who Ram is, in three sides: engineering, dance, management (his choice of three, 5 Dec 2026; there were five).
 * Every fact is from his resume. Each side has a strip of reels beside the phone: photos for now, and his own videos
 * (Instagram for dance, posts and the Hacker House for engineering, Newral and the D2C brand for management) once he sends them.
 * `lede` is written from Ram's brief (23 Dec 2026): "dancer turned engineer turned manager kind of thing".
 */
/**
 * One picture in a side's strip. Most are a stop of the journey, shown with that stop's photo and title; `title` replaces
 * the title where the strip needs to say more. An event that is not a stop (it is not in the resume, so it is not on the
 * road or any ride) carries `id` and Ram's own words as its title, and shows a card until he sends its photo.
 */
export type Reel = {
  stop?: StopId;
  id?: string;
  title?: string;
  /** The year, for an event that is not a stop. */
  year?: string;
  /** A picture for this strip only, in place of the stop's own. */
  photo?: string;
  /** A wide picture is shown whole in the tall tile, over a blurred copy of itself, instead of being cut to fit. */
  whole?: boolean;
  /** A video file of Ram's own, shown in place of the photo. */
  video?: string;
};
export const ABOUT = {
  title: 'About Ram',
  lede: 'Dancer turned engineer turned product manager.',
  hello: 'Hi, I’m Ram.',
  /**
   * Ram's own introduction (sent 5 Dec 2026), cut down for the page. Every figure is the resume's: his spoken version
   * also had a user count and "in four months" / "in two months", which the resume does not carry, so they are left out.
   */
  // Ram's own three lines (23 Dec 2026): the longer intro was too much text
  intro: [
    'I love being on stage.',
    'I can build anything in tech.',
    'Right now, I’m in love with growth and strategy.',
  ],
  facets: [
    {
      id: 'engineering',
      label: 'Engineering',
      title: 'Build anything in Tech & AI',
      text: 'Rank 1 coder of 400+ in my MCA. A Day-0 placement at Ciena, then its company-wide award as a new grad: 4 of 14,000.',
      trip: 'ciena',
      // Ram's order (23 Dec 2026): the whole road from the MCA to joining Newral as an engineer
      reels: [
        { stop: 'amity', title: 'Started my MCA at Amity' },
        { stop: 'rank-1' },
        { stop: 'ingenious', title: 'Research intern, Ingenious' },
        { stop: 'ciena' },
        { stop: 'full-time' },
        { stop: 'edst' },
        { stop: 'cienagpt' },
        { stop: 'super-30' },
        { stop: 'super30-ships', title: 'Shipping on nights and weekends' },
        { stop: 'newral', title: 'Joined Newral as a software engineer' },
        { stop: 'wingathon' },
      ],
    },
    {
      id: 'dance',
      label: 'Dance',
      title: 'Own the stage',
      text: 'Won 10 college dance competitions, choreographed for the Ramjas Dance Society, and reached the World Top 16 in Chicago.',
      trip: 'dance',
      // Ram's order (23 Dec 2026). The last one is not in the resume: its name is read from the banner in the photo he sent (MUvelt, an inter-fraternity dance competition)
      reels: [{ stop: 'ramjas', title: 'Joined Ramjas College' }, { stop: 'dance-wins' }, { stop: 'world-battle' }, { stop: 'choreography' }, { id: 'mu-velt', year: '2026', title: 'Won MUvelt, the dance battle at Masters’ Union', photo: '/images/mu-velt.webp' }],
    },
    {
      id: 'management',
      label: 'Management',
      title: 'Growth & Strategy',
      text: `Product Lead at Newral: ${FIG.mrr} MRR. Built and sold a ride-hailing app. Now running a ${FIG.sales} D2C brand at Masters’ Union.`,
      trip: 'newral',
      // Ram's order (23 Dec 2026). The last one is not in the resume; it is from his own account: Greenr, a chain of 12 cafes, took up the inventory management tool and was onboarded with its 180 brands. TODO(Ram): year
      reels: [
        { stop: 'tech-lead' },
        { stop: 'synappses-team', title: `Led a ${FIG.team}-member team`, whole: true },
        { stop: 'product-manager', title: `Product Lead, ${FIG.mrr} MRR`, whole: true },
        { stop: 'unbothrrd-stalls', title: `unBothrrd, a ${FIG.sales} business` },
        { stop: 'trucost', title: 'TruCost, built for a client and sold', whole: true },
        { stop: 'leetcase', title: `LeetCase launched, ${FIG.leetUsers} users onboarded`, whole: true },
        { id: 'greenr', title: 'Onboarded Greenr, a chain of 12 cafes, with its 180 brands', photo: '/images/greenr.webp' },
      ],
    },
  ] as { id: FacetId; label: string; title: string; text: string; trip: TripId; reels: Reel[] }[],
};

/* ------------------------------------------------------------------ logos */

/**
 * Each organisation's own logo, from public/images/logos, by trip. A trip that is not listed shows its pictogram.
 * The files were taken from each organisation's own website on 21 Nov 2026, with Ram's yes.
 */
export const LOGO: Partial<Record<TripId, string>> = {
  ingenious: '/images/logos/ingenious.webp',
  trucost: '/images/logos/trucost.webp',
  newral: '/images/logos/newral.webp',
  ciena: '/images/logos/ciena.webp',
  'super-30': '/images/logos/100xschool.webp',
  'masters-union': '/images/logos/masters-union.webp',
  ramjas: '/images/logos/ramjas.webp',
  amity: '/images/logos/amity.webp',
  'st-dominics': '/images/logos/st-dominics.webp',
  leetcase: '/images/logos/leetcase.webp',
  sortifystays: '/images/logos/sortifystays.webp',
  unbothrrd: '/images/logos/unbothrrd.webp',
  cameo: '/images/logos/cameo.webp',
  synappses: '/images/logos/synappses.webp',
};
