/**
 * Photos for the /uber page. Every photo is read from the site's own journey (lib/data.ts) by its id,
 * is a product screenshot the main site already shows, or is a picture Ram supplied for a stop (new-photos, 21 and 22 Dec 2026).
 * A photo is attached to a stop only where the journey ties it to that stop.
 */
import { JOURNEY } from './data';
import { stop, type StopId, type TripId } from './uber';

export type Photo = {
  src: string;
  /** Caption and alt text: the journey's own title and place for that photo. */
  alt: string;
  caption: string;
  /** Posters and screenshots are shown whole instead of cropped. */
  contain?: boolean;
  /** The file has black bars baked in above and below: the real picture is this many times wider than tall, in the middle. */
  band?: number;
};

/** Journey photos saved with black bars, and the shape of the picture inside them. */
const BAND: Record<string, number> = { 'ciena-award': 2.2 };

/** A photo from the journey, by the journey's id. */
function fromJourney(id: string): Photo | null {
  const m = JOURNEY.find((x) => x.id === id);
  return m?.image ? { src: m.image, alt: `${m.title}, ${m.org}`, caption: m.title, contain: m.fullImage, band: BAND[id] } : null;
}

/** Product screenshots, the same files the main site's Work chapter uses. */
const SHOT: Record<string, Photo> = {
  trucost: { src: '/images/trucost.webp', alt: 'TruCost app screen', caption: 'TruCost, the rider app', contain: true },
  sortifystays: { src: '/images/sortifystays.webp', alt: 'SortifyStays logo', caption: 'SortifyStays', contain: true },
  ingenious: { src: '/images/ingenious.webp', alt: 'Ingenious Research Solutions logo', caption: 'Ingenious Research Solutions', contain: true },
  'leetcase-hints': { src: '/images/leetcase-hints.webp', alt: 'LeetCase case workspace with the hints panel', caption: 'LeetCase, hints and the guided solve', contain: true },
  'unbothrrd-stalls': { src: '/images/unbothrrd-stalls.webp', alt: 'The team at a pop-up stall', caption: 'Pop-up stalls' },
  'unbothrrd-store': { src: '/images/unbothrrd-store.webp', alt: 'unBothrrd online storefront', caption: 'unBothrrd, the online storefront', contain: true },
  'synappses-lms': { src: '/images/synappses-lms.webp', alt: 'Synappses website and dashboard', caption: 'Synappses, the AI LMS', contain: true },
  'synappses-team': { src: '/images/synappses-team.webp', alt: 'The Synappses team, drawn as an illustration', caption: 'The Synappses team' },
  'trucost-launch': { src: '/images/trucost-launch.webp', alt: 'TruCost cabs lined up on the road', caption: 'TruCost cabs at launch' },
  'trucost-ads': { src: '/images/trucost-ads.webp', alt: 'A TruCost cab with its driver', caption: 'A TruCost cab on the road' },
  'super30-ships': { src: '/images/super30-ships.webp', alt: 'A laptop with code open, late at night', caption: 'Building on nights and weekends' },
  cameo: { src: '/images/cameo.webp', alt: 'Cameo website', caption: 'Cameo, cafe shelf space for D2C brands', contain: true },
  greenr: { src: '/images/greenr.webp', alt: 'A shelf of brands at a Greenr cafe', caption: 'A shelf at Greenr' },
  leetcase: { src: '/images/leetcase.webp', alt: 'LeetCase product screen', caption: 'LeetCase', contain: true },
  synappses: { src: 'https://res.cloudinary.com/ewpg7mfj/image/upload/w_900/f_auto,q_auto/v1792334002/Screenshot_2026-10-18_at_8.02.57_PM_fhkljn.png', alt: 'Synappses website', caption: 'Synappses', contain: true },
  unbothrrd: { src: 'https://res.cloudinary.com/ewpg7mfj/image/upload/w_900/f_auto,q_auto/v1792334117/Screenshot_2026-10-18_at_8.04.50_PM_qodm99.png', alt: 'unBothrrd storefront', caption: 'unBothrrd, the storefront', contain: true },
};

/** Which journey photo belongs to each stop on the map. */
const STOP_JOURNEY: Partial<Record<StopId, string>> = {
  'st-dominics': 'class-12',
  ramjas: 'ramjas',
  'dance-wins': 'dance-wins',
  'world-battle': 'world-battle',
  choreography: 'choreographer',
  amity: 'mca',
  'rank-1': 'rank-1',
  ciena: 'ciena-intern',
  'full-time': 'ciena-fte',
  edst: 'ciena-award',
  cienagpt: 'cienagpt',
  'super-30': 'hacker-house',
  newral: 'newral-swe',
  'tech-lead': 'best-employee',
  wingathon: 'wingathon',
  'product-manager': 'newral-pm',
  trucost: 'trucost',
  'masters-union': 'masters-union',
  leetcase: 'leetcase',
};

/** Stops whose picture is a product image, not a journey photo. */
const STOP_SHOT: Partial<Record<StopId, Photo>> = {
  sortifystays: SHOT.sortifystays,
  ingenious: SHOT.ingenious,
  'trucost-launch': SHOT['trucost-launch'],
  'trucost-ads': SHOT['trucost-ads'],
  'super30-ships': SHOT['super30-ships'],
  'leetcase-hints': SHOT['leetcase-hints'],
  'cameo-shelf': SHOT.cameo,
  'cameo-greenr': SHOT.greenr,
  'synappses-lms': SHOT['synappses-lms'],
  'synappses-team': SHOT['synappses-team'],
  'unbothrrd-stalls': SHOT['unbothrrd-stalls'],
  'unbothrrd-store': SHOT['unbothrrd-store'],
};

/** A stop's own photo. Null means Ram has not supplied one yet: the gallery hangs a card saying so in its place. */
export function stopPhoto(id: StopId): Photo | null {
  const j = STOP_JOURNEY[id];
  return j ? fromJourney(j) : (STOP_SHOT[id] ?? null);
}

/** The gallery for each trip: Ram's own photos first. Entries starting with "shot:" are product screenshots. */
const TRIP_SOURCES: Record<TripId, string[]> = {
  ingenious: ['shot:ingenious'],
  trucost: ['trucost', 'shot:trucost-launch', 'shot:trucost-ads', 'shot:trucost'],
  newral: ['newral-pm', 'best-employee', 'wingathon', 'newral-tpl'],
  ciena: ['ciena-award', 'cienagpt', 'ciena-fte'],
  leetcase: ['shot:leetcase', 'shot:leetcase-hints'],
  unbothrrd: ['shot:unbothrrd-stalls', 'shot:unbothrrd-store', 'shot:unbothrrd'],
  cameo: ['shot:cameo', 'shot:greenr'],
  synappses: ['shot:synappses-lms', 'shot:synappses-team', 'shot:synappses'],
  sortifystays: ['shot:sortifystays'],
  'super-30': ['hacker-house', 'shot:super30-ships'],
  dance: ['world-battle', 'dance-wins', 'choreographer'],
  'st-dominics': ['class-12'],
  ramjas: ['dance-wins', 'choreographer', 'ramjas'],
  amity: ['rank-1', 'mca'],
  'masters-union': ['masters-union', 'shot:leetcase', 'shot:unbothrrd'],
  'idle-minutes': ['trucost', 'shot:trucost'],
  story: ['class-12', 'world-battle', 'rank-1', 'ciena-award', 'wingathon', 'trucost'],
};

export function tripPhotos(id: TripId): Photo[] {
  return TRIP_SOURCES[id].map((k) => (k.startsWith('shot:') ? SHOT[k.slice(5)] : fromJourney(k))).filter((p): p is Photo => !!p);
}

/** Ram's portrait, the cut-out the main site uses. */
export const PORTRAIT: Photo = { src: '/images/ram-cutout.webp', alt: 'Ram Bhardwaj', caption: 'Ram Bhardwaj' };

/* ------------------------------------------------------------------ what happened at each stop */

export type StopStory = { title: string; org: string; body: string; points: string[]; stat?: string };

/**
 * Where the site's journey text disagrees with the briefs on a number, the briefs win.
 * These lines replace the journey's own for that stop.
 */
const BODY_OVERRIDE: Partial<Record<StopId, string>> = {
  'masters-union': 'Learning business by running one: unBothrrd, a D2C brand with ₹7.2L in sales in 2 months, and first core member of the Netflix Fraternity.',
};
/** Journey points that carry a number the briefs do not use on this page. */
const SKIP_POINT = /75%/;

/** The longer description of a stop, in the journey's own words. Stops the journey does not cover get their map label only. */
export function stopStory(id: StopId): StopStory {
  const s = stop(id);
  const m = JOURNEY.find((x) => x.id === STOP_JOURNEY[id]);
  if (!m) return { title: s.name, org: s.note ?? '', body: '', points: [] };
  return { title: m.title, org: m.org, body: BODY_OVERRIDE[id] ?? m.body, points: (m.points ?? []).filter((x) => !SKIP_POINT.test(x)), stat: m.stat };
}

/** The same portrait as a halftone sticker, the one on the main site's title card. Used large, beside the phone. */
export const PORTRAIT_HALFTONE: Photo = { src: '/vox/me-suit.webp', alt: 'Ram Bhardwaj', caption: 'Ram Bhardwaj' };
