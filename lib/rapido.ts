/**
 * Everything the /rapido page says lives here. Ram's career itself is in lib/career.ts, shared with /uber.
 *
 * SCREENSHOT: a line marked this way stands in for Rapido's own in-app wording, which is not published anywhere.
 * Replace it once Ram sends screenshots of the app. The colours, marked the same way, are at the top of app/rapido/rapido.css.
 *
 * Kept off this page on purpose (see the positioning report, Dec 2026): "guaranteed", "5 minutes", "#1", "lowest price".
 * Rapido was fined over its 5-minute guarantee, and the others are contested claims.
 */

import { STOPS, type CareerTripId, type Stop, type StopId } from './career';
import { FIG } from './figures';
import { CASE_DETAIL } from './uber-cases';

export type PlaceId = Exclude<CareerTripId, 'story'>;

export const TRIBUTE = 'A fan-made portfolio by Ram Bhardwaj. Not affiliated with Rapido.';

export const LAUNCH = { mark: 'ram', line: 'Aapka captain aa raha hai' };

/* ------------------------------------------------------------------ Home */

export const HOME = {
  hello: 'Hi, I’m Captain Ram',
  role: 'Product manager. Built and sold a ride-hailing app.',
  where: 'Kahan chalein?', // SCREENSHOT: the search box on Rapido's home
  whereSub: 'Pick any stop in my career',
  recent: 'Popular drops',
  services: 'Explore',
  projects: 'Things I built',
  studies: 'Where I studied',
};

/** The first place is the one closest to Rapido: a ride-hailing app. */
export const WORK: PlaceId[] = ['trucost', 'newral', 'ciena', 'ingenious'];
export const PROJECTS: PlaceId[] = ['leetcase', 'unbothrrd', 'synappses', 'sortifystays'];
export const STUDIES: PlaceId[] = ['masters-union', 'super-30', 'amity', 'ramjas', 'st-dominics', 'dance'];
export const PLACES: PlaceId[] = [...WORK, ...PROJECTS, ...STUDIES];

/** One result per place, for the rows on Home. Only figures already on the resume. */
export const RESULT: Partial<Record<PlaceId, string>> = {
  trucost: `${FIG.drivers} drivers onboarded, sold for ${FIG.sold}`,
  newral: `${FIG.mrr} MRR as Product Lead`,
  ciena: '4 of 14,000 won the annual award',
  ingenious: 'Research intern on an ISRO project',
};

/* ------------------------------------------------------------------ the ride: the vehicle is how deep you go */

export type Vehicle = 'bike' | 'auto' | 'cab';

export const VEHICLES: { id: Vehicle; name: string; time: string; line: string }[] = [
  { id: 'bike', name: 'Bike', time: '30 sec', line: 'Only the headline numbers' },
  { id: 'auto', name: 'Auto', time: '1 min', line: 'What I did and what came of it' },
  { id: 'cab', name: 'Cab', time: '3 min', line: 'The full case study' },
];
/** A cab goes only where there is a full case study to read. */
export const vehiclesFor = (id: PlaceId) => VEHICLES.filter((v) => v.id !== 'cab' || !!CASE_DETAIL[id]);

export const RIDE = {
  search: { title: 'Where to?', placeholder: 'Search a company, college or project', none: 'No stop by that name. Try “Ciena” or “dance”.' },
  choose: { title: 'Choose your ride', fare: '₹0', book: 'Book {v}', premium: { name: 'Cab Premium', line: 'My proposal for Rapido. Still being written' } }, // SCREENSHOT: "Book" button
  /** What the phone says while a captain is found. */
  finding: [
    { title: 'Captain dhoondh rahe hain', line: 'Looking for a captain near you', ms: 1300 }, // SCREENSHOT
    { title: 'Captain mil gaya!', line: 'Ram accepted your ride', ms: 1100 }, // SCREENSHOT
  ],
  /** Rapido riders have one PIN that stays the same on every ride. This one is the year the road starts, in Mathura. */
  pin: { value: '2019', title: 'Share your PIN to start', line: '2019 is the year my road starts, in Mathura.', button: 'Share PIN with captain' }, // SCREENSHOT
  captain: { name: 'Ram Bhardwaj', role: 'Your captain' },
  onWay: { title: 'On the way to {name}', line: 'My stops go by as we ride' },
  skip: 'Skip the ride',
  arrived: 'Pahunch gaye!',
  tip: { title: 'Tip your captain', line: 'The whole tip goes to Ram.', share: 'Share page', copied: 'Link copied', call: 'Book a call' },
  next: 'Next drop',
  deeper: { auto: 'Go deeper by Auto', cab: 'Full case study by Cab' } as Record<Exclude<Vehicle, 'bike'>, string>,
};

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
    { at: 'services', title: 'Want to talk? Tap Parcel', text: 'Email me or book a call from there.' },
    { at: 'tabs', title: 'My journey is in Metro', text: 'Safety has the people who vouch for me. Profile is about me.' },
  ],
  /** It keeps going through a ride: one card for each moment. `{name}` is the place. */
  ride: {
    choose: { title: 'Pick a ride, then book it', text: 'The first one is the quickest read.' },
    finding: { title: 'Finding your captain', text: 'A few seconds. Nothing to tap yet.' },
    pin: { title: 'Share the PIN', text: 'Then we leave for {name}.' },
    riding: { title: 'We are on the way', text: 'Drag the map, or skip the ride.' },
    arrived: { title: 'Scroll to read, then go Home', text: 'The home button is at the top right.' },
  },
} as const;

/* ------------------------------------------------------------------ the metro line */

export type LineId = 'stage' | 'code' | 'product';
export const LINES: Record<LineId, { name: string; from: StopId; to: StopId }> = {
  stage: { name: 'Stage Line', from: 'st-dominics', to: 'amity' },
  code: { name: 'Code Line', from: 'amity', to: 'product-manager' },
  product: { name: 'Product Line', from: 'product-manager', to: 'you' },
};
export const METRO = {
  title: 'Metro',
  line: 'Mathura to today, with two changes on the way.',
  change: 'Change here',
  /** The two places where the career changed lines: the same two turns as REROUTES in lib/career.ts. */
  changes: { amity: 'From the stage to software', 'product-manager': 'From engineering to product' } as Partial<Record<StopId, string>>,
  ride: 'Ride there',
};
const at = (id: StopId) => STOPS.findIndex((s) => s.id === id);
/** The line that brings you into a station. */
export const lineOf = (s: Stop): LineId => (at(s.id) <= at('amity') ? 'stage' : at(s.id) <= at('product-manager') ? 'code' : 'product');

/** Short names for the big map, where the full ones would run into each other. */
export const STATION: Partial<Record<StopId, string>> = {
  'st-dominics': 'St. Dominic’s, Mathura',
  'dance-wins': '10 dance wins',
  'world-battle': 'World Top 16',
  choreography: 'Dance Society',
  'rank-1': 'Rank 1 coder',
  ingenious: 'Ingenious Research',
  edst: 'EDST award',
  cienagpt: 'CienaGPT Top 10',
  'super-30': 'Super 30',
  'tech-lead': 'Tech Lead',
  sortifystays: 'SortifyStays',
  wingathon: 'YC Wingathon',
  leetcase: 'LeetCase',
  you: 'You are here',
};

/* ------------------------------------------------------------------ Safety, Parcel, Profile */

export const SAFETY = {
  title: 'Safety',
  line: 'Before you ride with someone, check who vouches for them.',
  contacts: 'Trusted contacts',
  source: 'Recommendations from LinkedIn, word for word',
  insured: { title: 'Insured ride', line: 'The numbers here come from my resume. What I haven’t written yet says so.' },
};

export const PARCEL = {
  title: 'Parcel',
  line: 'Send me your role. I reply fastest by email.',
  subject: 'Parcel for Captain Ram: Product Manager role',
  email: 'Send a role by email',
  linkedin: 'Message on LinkedIn',
  resume: 'Get my resume (PDF)',
  meet: 'Book a call',
  copy: 'Copy email address',
  copied: 'Copied',
};

export const PROFILE_TAB = {
  title: 'Captain profile',
  status: 'Open to PM roles',
  main: 'Open my main site',
  mini: 'Ask Mini Ram',
};

export const SERVICES = [
  { id: 'metro', name: 'Metro', line: 'My journey' },
  { id: 'parcel', name: 'Parcel', line: 'Send a role' },
  { id: 'safety', name: 'Safety', line: 'References' },
  { id: 'profile', name: 'Captain', line: 'About me' },
] as const;

export const TABS = [
  { id: 'home', name: 'Ride' },
  { id: 'metro', name: 'Metro' },
  { id: 'safety', name: 'Safety' },
  { id: 'profile', name: 'Profile' },
] as const;

/* ------------------------------------------------------------------ beside the phone */

export const STAGE = {
  headline: ['Your captain', 'is 2 min away.'],
  line: 'I’m Ram, a product manager. The phone is my portfolio: tap a drop and ride there.',
  hint: 'Everything is tapped in the phone',
};
