'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { RIDE, STOPS, STOP_LINE, STOP_TITLE, monthLabel, routeOf, type Stop, type Trip, type TripId } from '@/lib/uber';
import { stopPhoto } from '@/lib/uber-photos';
import Mark from './Mark';
import { useDriveClock } from './useDriveClock';
import { useStorySound } from './storySound';
import STORY_SAY from '@/lib/uber-story.json';

/*
 * The road, seen from the driver's seat: a gallery corridor with two white walls and the road for a floor.
 * The corridor is a ring. Both walls bend the same way, so the road curves out of sight ahead. The stops hang on alternate walls as pictures, each with a
 * label under it: what the stop was, and in one line what Ram did there (Ram, 6 Dec 2026). The picture the car has reached swings out to face the viewer.
 *
 * On a ride it stands beside the phone in place of a second map and ends at the lit doorway of the destination.
 * The ride through the whole story passes every stop, ending at Masters' Union.
 *
 * Everything on screen is worked out from one number, how far round the ring the car is. Nothing here is pressed:
 * the phone holds every control.
 */

/** One stretch between two frames, and the wait at each frame, in milliseconds. The phone's car keeps the same time. */
const TRAVEL = 1700;
const WAIT = 1100;
/** A long ride (the whole story) moves a little quicker, so it does not outstay its welcome. */
const timing = (legs: number) => (legs > 8 ? { travel: 1300, wait: 800 } : { travel: TRAVEL, wait: WAIT });

type Item = { s: Stop; kicker: string; trip: TripId };

/**
 * Every stop of Ram's story in the order the gallery shows it: oldest first, ending at Masters' Union,
 * where he is now. LeetCase, launched from there, hangs just before it.
 */
const STORY: Stop[] = (() => {
  const all = STOPS.filter((x) => x.type !== 'you').sort((a, b) => a.when.localeCompare(b.when));
  return [...all.filter((x) => x.id !== 'masters-union'), ...all.filter((x) => x.id === 'masters-union')];
})();

/** The pictures a ride passes: a place's own stops, or for the ride through the whole story, every stop there is. */
function framesOf(t: Trip): Item[] {
  if (t.id === 'story') return STORY.map((s, i) => ({ s, kicker: `Stop ${i + 1} of ${STORY.length}`, trip: s.trip }));
  const { pickup, stops } = routeOf(t);
  return [...(pickup ? [{ s: pickup, kicker: RIDE.route.pickup, trip: t.id }] : []), ...stops.map((s, i) => ({ s, kicker: `Stop ${i + 1} of ${stops.length}`, trip: t.id }))];
}

/** The caption of each stop on the ride through the whole story, and how long its voice runs (made by scripts/uber-film/story_voice.py). */
const SAY = STORY_SAY.lines as Record<string, { text: string; seconds?: number }>;
const sayUrl = (id: string) => `/uber/story/${id}.mp3`;
/** The music under the ride and the film: made for this page from plain tones (scripts are not needed to play it). Returns how to stop it. */
export function playBed(volume: number): () => void {
  const a = new Audio('/uber/music-bed.mp3');
  a.loop = true;
  a.volume = volume;
  a.play().catch(() => {});
  return () => a.pause();
}
/** Say a line from its first word. A browser may refuse sound it was not asked for; the caption is there either way. */
function sayFromStart(a: HTMLAudioElement) {
  a.currentTime = 0;
  a.play().catch(() => {});
}

/**
 * A ride's timetable: how long each stretch between two pictures takes, and how long the view rests at each picture.
 * A ride to one place starts moving at once and rests the same time everywhere. The ride through the whole story
 * rests at every picture, the first included, for as long as that stop's line takes to say.
 */
function plan(t: Trip, frames: Item[]): { travel: number; waits: number[]; total: number } {
  const legs = Math.max(1, frames.length);
  const pace = timing(legs);
  const whole = t.id === 'story';
  const travel = whole ? 850 : pace.travel;
  const waits = whole ? frames.map((f) => Math.round((SAY[f.s.id]?.seconds ?? 0.8) * 1000) + 450) : frames.map((_, i) => (i === 0 ? 0 : pace.wait));
  return { travel, waits, total: legs * travel + waits.reduce((a, b) => a + b, 0) };
}

/** How long a ride to this destination lasts: one stretch for each picture, the last one ending at the door. */
export function rideMs(t: Trip): number {
  return plan(t, framesOf(t)).total;
}

/** Sizes of the corridor, in its own pixels. */
const R = 1500; // from the middle of the ring to the middle of the road
const HALF = 470; // from the middle of the road to a wall
const NEAR = 300; // how far ahead the frame the car is at hangs
const PANELS = 26; // flat pieces each wall, the floor and the roof are built from
/** Which way the road bends: 1 to the right (clockwise from above), -1 to the left (anti-clockwise). */
const BEND = -1;
/** While the ride is being requested the view stands this far short of the first picture, looking down the corridor. */
const BACK = -0.72;
/**
 * The wall stays out of sight while the ride is being requested and comes up only once Start the ride is there,
 * so the phone alone is watched until then (Ram, 7 Dec 2026, on trial). Set to false to show the wall from the first step again.
 */
const HIDE_UNTIL_READY = true;
const MIN_SLOTS = 12; // fewer pictures than this are hung again further round, so the ring is never bare
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const date = (x: Stop) => (x.monthAssumed ? x.when.slice(0, 4) : monthLabel(x.when, true));
const rad = (x: number) => `${x.toFixed(5)}rad`;

/** The strip under the scene. At a picture it says only which stop this is and when: the picture's own label says the rest. */
type Caption = { kicker: string; title: string; when: string; line: string; slim?: boolean };

const captionOf = (x: Item): Caption => ({ kicker: x.kicker, title: STOP_TITLE[x.s.id], when: date(x.s), line: '', slim: true });

/** The two walls, the road and the roof: the same for every ride, so they are worked out once. */
const SHELL = Array.from({ length: PANELS }, (_, i) => {
  const a = (i / PANELS) * Math.PI * 2;
  const chord = (r: number) => 2 * r * Math.tan(Math.PI / PANELS) + 2;
  const outer = chord(R + HALF);
  const inner = chord(R - HALF);
  return (
    <div key={i} className="cor-seg" style={{ transform: `rotateY(${rad(-BEND * a)})` }}>
      <div className="cor-wall l" style={{ width: outer, marginLeft: -outer / 2, transform: `translate3d(${-BEND * (R + HALF)}px, 0, 0) rotateY(90deg)` }} />
      <div className="cor-wall r" style={{ width: inner, marginLeft: -inner / 2, transform: `translate3d(${-BEND * (R - HALF)}px, 0, 0) rotateY(90deg)` }} />
      <div className="cor-floor" style={{ height: outer, marginTop: -outer / 2, transform: `translate3d(${-BEND * R}px, 300px, 0) rotateX(90deg)` }} />
      <div className="cor-roof" style={{ height: outer, marginTop: -outer / 2, transform: `translate3d(${-BEND * R}px, -300px, 0) rotateX(90deg)` }} />
    </div>
  );
});

/**
 * The ring itself. `items` are hung one to a slot, again and again until the ring is full; `at` is the slot the car
 * is at. `door` closes the road at that slot with the destination's doorway.
 */
function Ring({ items, at, door }: { items: Item[]; at: number; door?: { slot: number; trip: Trip; name: string } }) {
  const n = items.length + (door ? 1 : 0);
  const slots = Math.max(1, Math.ceil(MIN_SLOTS / Math.max(1, n))) * Math.max(1, n);
  const gap = (Math.PI * 2) / slots; // the angle from one frame to the next
  const lead = NEAR / R;
  return (
    <div className="cor-scene">
      <div className="cor-world" style={{ transform: `translate3d(${BEND * R}px, 0, 0) rotateY(${rad(BEND * at * gap)})` }}>
        {SHELL}
        {Array.from({ length: slots }, (_, j) => {
          const k = j % n;
          if (k >= items.length) return null; // the door's slot
          const { s, trip } = items[k];
          // how far ahead of the car this slot is
          const d = j - at;
          // a frame the car has passed is behind the viewer, and one far round the bend is hidden by the wall
          // on a ride the pictures past the door are never reached
          if (door && j > door.slot) return null;
          // it stays in the page, unseen, so its photo is already loaded when the car comes round to it
          const hidden = d < -0.75 || d > 6.5;
          const left = j % 2 === 0;
          // 1 when the car is at this frame, falling to 0 half a stretch either side
          const face = Math.max(0, 1 - Math.abs(d) * 2.2);
          const turn = lerp(90, 16, ease(face)) * (left ? 1 : -1) * BEND;
          const off = lerp(HALF - 6, 250, ease(face)) * (left ? 1 : -1);
          // a stop with no photo of its own says so, rather than borrow another stop's: Ram reads these as his list of photos to send
          const photo = stopPhoto(s.id);
          return (
            <figure
              key={j}
              className={`cor-frame ${face > 0.5 ? 'on' : ''} ${hidden ? 'out' : ''}`}
              style={{ transform: `rotateY(${rad(-BEND * (lead + j * gap))}) translate3d(${(-BEND * (R + off)).toFixed(1)}px, -34px, 0) rotateY(${turn.toFixed(2)}deg)` } as CSSProperties}
            >
              <span className="cor-pic">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className={photo.contain ? 'contain' : ''} src={photo.src} alt="" width={640} height={400} decoding="async" />
                ) : (
                  <span className="cor-owed">
                    <Mark id={trip} size={44} />
                    <b>{RIDE.owedPhoto}</b>
                  </span>
                )}
              </span>
              <figcaption>
                <b>{STOP_TITLE[s.id]}</b>
                <span>{STOP_LINE[s.id]}</span>
              </figcaption>
            </figure>
          );
        })}
        {/* the door is hung only once the car is near it: on a full ring it stands just behind the start, and showed through there */}
        {door && door.slot - at < 6.5 && (
          <div className="cor-door" style={{ transform: `rotateY(${rad(-BEND * (lead + door.slot * gap + 260 / R))}) translate3d(${-BEND * R}px, 0, 0)` }}>
            <span className="cor-door-logo">
              <Mark id={door.trip.id} size={120} />
            </span>
            <b>{door.name}</b>
          </div>
        )}
      </div>
    </div>
  );
}

function Plate({ c }: { c: Caption }) {
  return (
    <div className={`cor-plate ${c.slim ? 'slim' : ''}`}>
      <small>{c.kicker}</small>
      {!c.slim && <b>{c.title}</b>}
      {c.when && <span>{c.when}</span>}
      {c.line && <p>{c.line}</p>}
    </div>
  );
}

type Props = {
  trip: Trip;
  /** The drive's name; a new one drives again, null means no drive is running. */
  drive: string | null;
  skip?: string | null;
  /** The ride is still being requested: the view waits a little short of the first picture. */
  waiting: boolean;
  /** The driver has arrived: the view walks up to the first picture, so the ride starts from standing in front of it. */
  near?: boolean;
  /** The drive is over: the view rests at the door. */
  arrived: boolean;
  reducedMotion: boolean;
  onDone: () => void;
  /** A card laid over the top-right corner (the request, while it runs). */
  dock?: ReactNode;
};

/** A ride to one place: round the bend past its stops, to its doorway. */
export default function Corridor({ trip, drive, skip, waiting, near, arrived, reducedMotion, onDone, dock }: Props) {
  const frames = framesOf(trip);
  // the car's places to be: each frame, then the door
  const last = frames.length;
  const { travel, waits, total } = plan(trip, frames);
  const clock = useDriveClock(drive, reducedMotion ? 0 : total, { skip, onDone });

  // the walk up to the first picture, once the driver is there: before it the walls are only looked down, never jumped to
  const walkUp = useDriveClock(waiting && near ? `near:${trip.id}` : null, reducedMotion ? 0 : 1300, {});

  // where the car is, counted in frames: 0 at the first, `last` at the door
  let at = 0;
  if (waiting) at = near ? lerp(BACK, 0, ease(walkUp)) : BACK;
  else if (arrived || !drive || clock >= 1) at = last;
  else {
    // rest at picture i, then drive on to the next: the last stretch ends at the door
    let t = clock * total;
    let i = 0;
    while (i < last - 1 && t >= (waits[i] ?? 0) + travel) {
      t -= (waits[i] ?? 0) + travel;
      i += 1;
    }
    at = i + ease((t - (waits[i] ?? 0)) / travel);
  }
  const whole = trip.id === 'story';
  const now = Math.max(0, Math.round(at));
  const caption = now >= last ? { kicker: RIDE.route.drop, title: whole ? 'Today' : trip.name, when: trip.leg?.[1].when ?? '', line: trip.sub } : captionOf(frames[now]);
  // on the ride through the whole story each stop has a line of its own, shown under the scene and said aloud
  const telling = whole && !!drive && !waiting && !arrived && clock < 1 && now < last ? frames[now].s.id : null;
  const say = telling ? SAY[telling] : null;
  const sound = useStorySound();
  // every line is fetched when the ride starts, so each one starts the moment its picture is reached and is never cut short
  const voices = useRef<Record<string, HTMLAudioElement>>({});
  useEffect(() => {
    if (!whole || !drive || reducedMotion) return;
    for (const f of frames) {
      if (voices.current[f.s.id]) continue;
      const a = new Audio(sayUrl(f.s.id));
      a.preload = 'auto';
      voices.current[f.s.id] = a;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the frames of a trip never change
  }, [whole, drive, reducedMotion]);
  useEffect(() => {
    if (!telling || !sound || reducedMotion) return;
    const a = voices.current[telling] ?? (voices.current[telling] = new Audio(sayUrl(telling)));
    sayFromStart(a);
  }, [telling, sound, reducedMotion]);
  // the voice stops only when it is switched off, the ride is skipped or over, or the corridor goes away
  const riding = whole && !!drive && !waiting && !arrived && clock < 1;
  useEffect(() => {
    if (riding && sound) return;
    Object.values(voices.current).forEach((a) => a.pause());
  }, [riding, sound]);
  useEffect(() => {
    const all = voices.current;
    return () => Object.values(all).forEach((a) => a.pause());
  }, []);
  // a quiet bed of music under the voice, for as long as the ride runs with sound on
  useEffect(() => {
    if (!riding || !sound || reducedMotion) return;
    return playBed(0.16);
  }, [riding, sound, reducedMotion]);

  return (
    <div className={`cor ${HIDE_UNTIL_READY && waiting && !near ? 'hold' : ''}`} role="img" aria-label={`A curved gallery corridor on the way to ${trip.name}. ${caption.kicker}: ${caption.title}.${now < last ? ` ${STOP_LINE[frames[now].s.id]}` : ''}`}>
      <Ring items={frames} at={at} door={{ slot: last, trip, name: whole ? 'Today' : trip.name }} />
      {say ? (
        <p className="cor-say" key={telling} aria-live="polite">
          <small>{caption.kicker}</small>
          {say.text}
        </p>
      ) : (
        <Plate key={caption.title} c={caption} />
      )}
      {dock && <div className="cor-dock">{dock}</div>}
    </div>
  );
}

/**
 * The full story, told one stop at a time: the phone steps through the stops, and the corridor walks to each one.
 * `at` is 0 before the first stop, then the number of the stop being told. The telling itself is docked on top.
 */
export function Walk({ trip, stops, at, dock }: { trip: Trip; stops: Stop[]; at: number; dock?: ReactNode }) {
  const items: Item[] = stops.map((s, i) => ({ s, kicker: `Stop ${i + 1} of ${stops.length}`, trip: s.type === 'you' ? trip.id : s.trip }));
  const now = Math.max(0, Math.min(items.length - 1, at - 1));
  return (
    <div className="cor step" role="img" aria-label={`A curved gallery corridor through ${trip.name}. ${items[now].kicker}: ${STOP_TITLE[items[now].s.id]}. ${STOP_LINE[items[now].s.id]}`}>
      <Ring items={items} at={now} />
      {dock && <div className="cor-dock tale">{dock}</div>}
    </div>
  );
}
