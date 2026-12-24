/**
 * The /rapido page's own words: labels, buttons, ride states and the tutorial.
 *
 * Nothing about Ram's career is written here. The places, results, numbers, bullets, photos, recommendations and the
 * About text are the ones /uber shows, read from the same files (lib/career.ts, lib/uber.ts, lib/uber-cases.ts,
 * lib/uber-photos.ts), so the two pages cannot disagree. Only the app around them differs.
 *
 * The app's wording follows Ram's screen recording of the Rapido app (Dec 2026); the measured colours are at the top
 * of app/rapido/rapido.css. Where the app states a figure of its own (minutes away, a drop time, a distance, how many
 * captains were asked), this page has no true figure to put there and says something it can stand behind instead.
 *
 * Kept off this page on purpose (see the positioning report, Dec 2026): "guaranteed", "5 minutes", "#1", "lowest price".
 */

import { REROUTES, STOPS, stop, type CareerTripId, type Stop, type StopId } from './career';
import { ABOUT, ACCOUNT, HOME as SHARED_HOME, PERSONAS, SHIPPED, TILES } from './uber';
import { CASE_DETAIL, CASE_MOVED } from './uber-cases';

export type PlaceId = Exclude<CareerTripId, 'story'>;


export const LAUNCH = { mark: 'ram', line: 'Aapka captain aa raha hai' };

/* ------------------------------------------------------------------ Home */

/** The same groups as /uber's Home: where Ram worked, where he studied, what he shipped. */
const tiles = TILES.map((t) => t.trip as PlaceId);
export const WORK: PlaceId[] = tiles.slice(0, 4);
export const STUDIES: PlaceId[] = [...tiles.slice(4), 'super-30'];
export const PROJECTS: PlaceId[] = SHIPPED as PlaceId[];
/** The photo grid: the projects, then the dance side, which /uber keeps on its Account tab. */
export const GRID: PlaceId[] = [...PROJECTS, ACCOUNT.dance.trip as PlaceId];
export const PLACES: PlaceId[] = [...WORK, ...PROJECTS, ...STUDIES, 'dance'];
/** The red result badge /uber puts on a tile. */
export const BADGE = Object.fromEntries(TILES.filter((t) => t.badge).map((t) => [t.trip, t.badge])) as Partial<Record<PlaceId, string>>;

export const HOME = {
  where: 'Where do you want to go?',
  /** The pill over the map: who is at the pickup point. */
  at: { name: ACCOUNT.name, line: `${ACCOUNT.status}. ${ABOUT.lede}` },
  other: 'Search for other places',
  explore: 'Explore',
  all: 'View All',
  projects: SHARED_HOME.tabs.shipped,
  places: 'Go places with Ram',
  hashtag: '#goRam',
  skills: 'What Ram is good at',
  save: 'Save {name}',
  unsave: 'Remove {name} from saved',
};

/* ------------------------------------------------------------------ the ride: the vehicle is how deep you go */

export type Vehicle = 'bike' | 'auto' | 'cab';

export const VEHICLES: { id: Vehicle; name: string; time: string; line: string; badge?: string }[] = [
  { id: 'bike', name: 'Bike', time: 'Quick read', line: 'Only the headline numbers', badge: 'FASTEST' },
  { id: 'auto', name: 'Auto', time: 'Longer read', line: 'What I did and what came of it' },
  { id: 'cab', name: 'Cab', time: 'Full read', line: 'The full case study' },
];
/** A cab goes only where there is a full case study to read. */
export const vehiclesFor = (id: PlaceId) => VEHICLES.filter((v) => v.id !== 'cab' || !!CASE_DETAIL[id]);
/** A project told inside another place's case study (/uber sends it there too). */
export const caseAt = (id: PlaceId) => CASE_MOVED[id] as PlaceId | undefined;

export const RIDE = {
  search: { title: 'Where to?', placeholder: 'Search a company, college or project', none: 'No stop by that name. Try “Ciena” or “dance”.', saved: 'Saved' },
  choose: {
    title: 'Choose a ride',
    fare: '₹0',
    book: 'Book {v}',
    stops: { none: 'Direct ride', one: '1 stop', many: '{n} stops' },
    pay: { name: 'Free ride', line: 'Nothing to pay: ₹0' },
    offers: 'Offers',
    premium: { name: 'Cab Premium', line: 'My proposal for Rapido. Still being written', badge: 'COMING SOON' },
  },
  pickup: { title: 'Check your pickup point', line: 'Your captain starts from here', confirm: 'Confirm pickup' },
  searching: {
    title: 'Searching in progress',
    found: 'Captain found',
    fare: 'Total Fare',
    amount: '₹0.0',
    details: 'Trip Details',
    active: 'Active Order',
    hurry: 'In a hurry?',
    skip: 'Skip the search',
    more: { title: 'Want a longer read?', line: 'Change it before the captain accepts', again: 'New Search with {v}', foot: 'Every ride is free' },
    ms: 1600,
  },
  /** Rapido riders have one PIN that stays the same on every ride. This one is the year the road starts. */
  pin: { value: '2019', label: 'Start ride with PIN', start: 'Share PIN, start ride' },
  captain: {
    banner: 'Captain Ram accepted your ride',
    title: 'Captain is',
    now: 'here',
    line: 'The ride starts when you share the PIN',
    role: 'Your captain',
    mail: 'Email Ram',
    message: 'Message Ram',
    from: 'Pickup from',
    like: 'Like the ride so far?',
    share: 'Share page',
    copied: 'Link copied',
    safety: 'Safety',
    pickup: 'Pickup',
  },
  onWay: { title: 'On the way to', line: 'My stops go by as we ride', skip: 'Skip the ride' },
  details: { places: 'Location Details', fare: 'Total Fare', pay: 'Free ride. Nothing to pay.', cancel: 'Cancel', close: 'Close', change: 'Change destination' },
  cancel: {
    title: 'Why do you want to cancel?',
    line: 'Please provide the reason for cancellation',
    reasons: ['Taking longer than expected', 'Change of plans', 'Wrong destination', 'Just looking around', 'Others'],
    next: 'Continue',
    back: 'Back',
    sure: 'Ram is already on the way to you',
    ask: 'Are you sure you want to cancel the current order?',
    yes: 'Cancel Ride',
    no: 'Go Back',
    done: 'Your ride has been cancelled successfully',
    ok: 'Done',
  },
  arrived: 'You have reached',
  tip: { title: 'Tip your captain', line: 'The whole tip goes to Ram.', share: 'Share page', copied: 'Link copied', call: 'Book a call' },
  next: 'Next drop',
  deeper: { auto: 'Go deeper by Auto', cab: 'Full case study by Cab' } as Record<Exclude<Vehicle, 'bike'>, string>,
  moved: 'Told in the {name} case study',
  /** Headings on the arrival page. The text under each is the shared career data. */
  parts: {
    result: 'Result',
    receipt: 'Your receipt',
    route: 'The route',
    problem: 'The problem',
    did: 'What I did',
    stops: 'Stops on this ride',
    learned: 'What I learned',
    photos: 'Photos',
    site: 'Open the live site',
    role: 'My role',
    owned: 'What I owned',
    numbers: 'Results in numbers',
    how: 'How I worked',
    more: 'More',
    differently: 'What I would do differently',
  },
};

/** The pill on the captain's photo changes every few seconds, as in the app. These are /uber's four sides of Ram. */
export const CAPTAIN_BADGES = PERSONAS.map((p) => p.label);

/* ------------------------------------------------------------------ the tutorial */

/** It runs on every page load, as /uber's does, and ends only when it is skipped or finished. */
export const GUIDE = {
  title: 'How this app works',
  next: 'Next',
  done: 'Got it',
  skip: 'Skip tutorial',
  end: 'End tutorial',
  kicker: 'Tutorial',
  again: 'Play the tutorial again',
  /** On Home: `at` is the part of the screen the finger taps. */
  steps: [
    { at: 'drops', title: 'Tap any place to start', text: 'Try TruCost. I ride you there and show my work.' },
    { at: 'where', title: 'Or search for a place', text: 'Every company, project and college, in one list.' },
    { at: 'explore', title: 'What you can book me for', text: 'Each one opens the work behind it.' },
    { at: 'tabs', title: 'Want to talk? Tap Meet', text: 'Travel is my journey. Profile is about me.' },
  ],
  /** It keeps going through a ride: one card for each moment. `{name}` is the place. */
  ride: {
    choose: { title: 'Pick a ride, then book it', text: 'The first one is the quickest read.' },
    pickup: { title: 'Confirm the pickup', text: 'I start from today and ride back to {name}.' },
    finding: { title: 'Finding your captain', text: 'A few seconds. Or skip the search.' },
    captain: { title: 'Share the PIN', text: 'Then we leave for {name}.' },
    riding: { title: 'We are on the way', text: 'Drag the map, or skip the ride.' },
    arrived: { title: 'Scroll to read, then go Home', text: 'The home button is at the top right.' },
  },
} as const;

/* ------------------------------------------------------------------ Travel: the journey as a metro line */

/** A station: a stop of the road, or the one this map adds. */
export type StationId = StopId | 'class-12';
export type Station = Omit<Stop, 'id'> & { id: StationId };
/** Ram asked for his Class 12 result as a station of its own (24 Dec 2026). It is on this map only: /uber keeps it inside St. Dominic's. */
const CLASS_12: Station = { ...STOPS[0], id: 'class-12', type: 'dot', name: 'Scored 91% in Class\u00a012' };
/** Also his ask (24 Dec 2026): after LeetCase, unBothrrd, Cameo and then Greenr. On /uber these are stops of the projects' own rides. */
const PROJECT_STATIONS: Station[] = [
  { ...stop('unbothrrd-stalls'), name: 'unBothrrd' },
  { ...stop('cameo-shelf'), name: 'Cameo' },
  { ...stop('cameo-greenr'), name: 'Onboarded Greenr' },
];
/** Taken off this map at his word (24 Dec 2026); it stays in the career file for the other pages. */
const OFF_MAP: StopId[] = ['choreography'];
export const STATIONS: Station[] = STOPS.filter((s) => !OFF_MAP.includes(s.id)).flatMap((s): Station[] => (s.id === 'st-dominics' ? [s, CLASS_12] : s.id === 'leetcase' ? [s, ...PROJECT_STATIONS] : [s]));

export type LineId = 'merit' | 'stage' | 'code' | 'engineer' | 'product' | 'growth';
export const LINES: Record<LineId, { name: string; from: StationId; to: StationId }> = {
  merit: { name: 'Merit Line', from: 'st-dominics', to: 'ramjas' },
  stage: { name: 'Stage Line', from: 'ramjas', to: 'amity' },
  code: { name: 'Code Line', from: 'amity', to: 'ciena' },
  engineer: { name: 'Engineer Line', from: 'ciena', to: 'newral' },
  product: { name: 'Product Line', from: 'newral', to: 'trucost' },
  growth: { name: 'Strategy & Growth Line', from: 'trucost', to: 'you' },
};
export const METRO = { title: 'Travel', change: 'Change here', ride: 'Ride there', unread: 'not opened yet', school: 'In Mathura.' };
const at = (id: StationId) => STATIONS.findIndex((s) => s.id === id);
/** Where the line changes, and what the road did there. Ram counts all of Newral as product (24 Dec 2026), so on this map that turn is at Newral. */
export const CHANGES: Partial<Record<StationId, string>> = {
  ramjas: 'Change here: from the classroom to the stage',
  ciena: 'Change here: from college to engineering',
  trucost: 'Change here: from product to growth',
  ...Object.fromEntries(REROUTES.map((r) => [r.before === 'product-manager' ? 'newral' : r.before, r.text])),
};
/** The line a station is listed under. A station where the line changes heads the new one. */
export const lineOf = (s: Station): LineId => (Object.keys(LINES) as LineId[]).findLast((id) => at(LINES[id].from) <= at(s.id))!;

/* ------------------------------------------------------------------ Safety, Meet, Profile */

export const SAFETY = {
  title: 'Safety',
  line: 'Before you ride with someone, check who vouches for them.',
  contacts: 'Trusted contacts',
  insured: { title: 'Insured ride', line: 'Every number here comes from my resume. What I haven’t written yet is left out.' },
  open: 'Who vouches for me',
};

export const MEET = {
  title: 'Meet',
  subject: 'Meet Captain Ram: Product Manager role',
  copy: 'Copy email address',
};

export const PROFILE_TAB = {
  title: 'Profile',
  experience: 'Experience', cases: 'Case studies',
  sides: 'Riding with',
  more: 'More',
};

export const TABS = [
  { id: 'home', name: 'Ride' },
  { id: 'metro', name: 'Travel' },
  { id: 'meet', name: 'Meet' },
  { id: 'profile', name: 'Profile' },
] as const;

/* ------------------------------------------------------------------ beside the phone */

export const STAGE = {
  headline: ['Your captain', 'is 2 min away.'],
  line: 'I’m Ram, a product manager. The phone is my portfolio: tap a drop and ride there.',
  hint: 'Everything is tapped in the phone',
};
