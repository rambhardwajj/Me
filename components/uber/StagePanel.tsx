'use client';

import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { PROFILE } from '@/lib/data';
import {
  ABOUT,
  ACTIVITY,
  EXPERIENCE,
  EXPLAIN,
  LOGO,
  RECOMMENDATIONS,
  LOST_PARTS,
  PERSONAS,
  REROUTES,
  RESERVE,
  RIDE,
  SHIPPED,
  PROJECT_SITE,
  STAGE,
  STOPS,
  STOP_TITLE,
  minLabel,
  minutesAway,
  monthLabel,
  ownStops,
  rideEvents,
  STOP_LINE,
  stop,
  trip as getTrip,
  type PersonaId,
  type Stop,
  type StopId,
  type Trip,
  type TripId,
} from '@/lib/uber';
import { stopPhoto, stopStory, tripPhotos, type Photo } from '@/lib/uber-photos';
import { routeBetween } from './LifeMap';
import { Icon, Pict } from './icons';
import Mark from './Mark';
import StreetMap from './StreetMap';
import { useRideStep } from './useRideStep';
import IdeaFilm from './IdeaFilm';
import Skills from './Skills';
import MeetPicker from './MeetPicker';
import Corridor, { Walk } from './Corridor';
import { GEO_HOME, PLACE_GEO, rideTo } from '@/lib/uber-geo';
import type { Ride } from './useRide';

/** The reroute note shown above the first stop after a turn in the road. */
const REROUTE: Partial<Record<StopId, string>> = Object.fromEntries(REROUTES.map((r) => [r.before, r.text]));

/** A photo that quietly steps aside if it cannot load. */
export function Shot({ photo, className = '', eager }: { photo: Photo; className?: string; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`ub-shot ${photo.contain ? 'contain' : ''} ${className}`} src={photo.src} alt={photo.alt} width={640} height={400} decoding="async" loading={eager ? 'eager' : 'lazy'} onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />;
}

const when = (s: Stop) => (s.type === 'you' ? 'Now' : s.monthAssumed ? s.when.slice(0, 4) : monthLabel(s.when, true));
const firstSentence = (text: string) => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;

type Row = { label: string; value: string };

/**
 * The column beside the map says one thing at a time, with no boxes: a small label, a photo, a name,
 * one sentence, at most three ruled rows and one action. Anything longer lives in the phone's Trip details
 * or in the project's Details dialog.
 */
function Brief({ label, bar, photo, meta, name, text, big, rows = [], children }: { label: string; bar?: number; photo?: Photo | null; meta?: string; name: string; text?: string; big?: { value: string; sub: string }; rows?: Row[]; children?: ReactNode }) {
  return (
    <div className="ub-brief">
      <p className="ub-kicker">{label}</p>
      {bar !== undefined && (
        <span className="ub-bar" aria-hidden="true">
          <i style={{ width: `${Math.round(bar * 100)}%` }} />
        </span>
      )}
      <div className="ub-brief-body" key={name}>
        {photo && (
          <span className="ub-brief-art">
            <Shot photo={photo} eager />
          </span>
        )}
        {meta && <p className="ub-brief-meta">{meta}</p>}
        <h3 className={name.length > 26 ? 'long' : ''}>{name}</h3>
        {text && <p className="ub-brief-p">{text}</p>}
        {big && (
          <p className="ub-brief-big">
            <b>{big.value}</b>
            <span>{big.sub}</span>
          </p>
        )}
        {rows.length > 0 && (
          <dl className="ub-receipt">
            {rows.slice(0, 3).map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <i aria-hidden="true" />
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {children && <div className="ub-brief-act">{children}</div>}
    </div>
  );
}

/** The stops a full story visits: the trip's own, in the order they happened. */


/** One trip as a tile in a grid: its photo, name and one line. */
function Tile({ t, i }: { t: Trip; i: number }) {
  const photo = tripPhotos(t.id)[0];
  return (
    <div className="ub-tile" style={{ ['--i' as string]: i }}>
      <div className="it">
        <span className="ub-tile-art">{photo && <Shot photo={photo} />}</span>
        <b>{t.name}</b>
        <small>{t.result ? `${t.result.value} · ${t.result.sub}` : t.sub}</small>
      </div>
    </div>
  );
}

/**
 * What opens beside a place on the map: its photo and logo, where and when it was, the headline number,
 * what happened there, and the way into the whole story.
 */
function PlaceCard({ s }: { s: Stop }) {
  const t = getTrip(s.trip);
  const own = s.name !== t.name && s.type === 'dot' ? s : null;
  const tell = own ? stopStory(own.id) : null;
  const photo = own ? (stopPhoto(own.id) ?? tripPhotos(t.id)[0]) : tripPhotos(t.id)[0];
  const marks = own ? [] : STOPS.filter((x) => x.type === 'dot' && x.trip === t.id).slice(0, 3);
  return (
    <div className="ub-pc" key={s.id}>
      <span className="ub-pc-art">
        {photo && <Shot photo={photo} eager />}
        <span className="ub-pc-away">{minLabel(minutesAway(s.when))} away</span>
      </span>
      <div className="ub-pc-head">
        <span className={`ub-pc-mark ${LOGO[t.id] ? 'logo' : ''}`}>
          <Mark id={t.id} size={LOGO[t.id] ? 44 : 30} />
        </span>
        <div>
          <p className="ub-pc-kick">{own ? `${when(own)} · at ${t.name}` : `${when(s)}${s.note ? ` · ${s.note.split('.')[0]}` : ''}`}</p>
          <h3>{tell ? tell.title : t.name}</h3>
        </div>
      </div>
      <p className="ub-pc-p">{tell ? (tell.body ? firstSentence(tell.body) : t.sub) : t.blurb}</p>
      {!own && t.result && (
        <p className="ub-pc-big">
          <b>{t.result.value}</b>
          <span>{t.result.sub}</span>
        </p>
      )}
      {marks.length > 0 && (
        <ul className="ub-pc-marks">
          {marks.map((m) => (
            <li key={m.id}>
              <i aria-hidden="true" />
              <span>{m.name}</span>
              <small>{when(m)}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type Props = {
  app: Ride;
  persona: PersonaId;
  reducedMotion: boolean;
};

/**
 * The panel beside the phone. It shows the phone's current moment at full size, and never repeats
 * what the phone is already saying.
 * It is a display, not a control (Ram, 26 Nov 2026): nothing here can be pressed. Every action lives in the phone,
 * so a visitor is never unsure which side to use. Pointing at a place on the map still shows what it was.
 */
/** Whether Home's map is what lies behind the page: on Home, with nothing else showing beside the phone. */
export const homeMapOn = (app: Ride) => app.where === 'home' && (!!app.sheet || !app.route);

const viewport = { sub: (f: () => void) => (window.addEventListener('resize', f), () => window.removeEventListener('resize', f)), w: () => window.innerWidth, h: () => window.innerHeight, zero: () => 0 };

/**
 * Home's map: every company Ram worked at and every institute he studied at, as logos on real streets, with no road
 * between them and no names. It lies behind the whole page, edge to edge, with the places framed in the space beside the phone.
 * It is looked at, not pressed, and pointing at it does nothing (Ram, 7 Dec 2026): the only thing a pointer brings up is the tip beside the phone.
 */
export function HomeMap({ reducedMotion, hush }: { reducedMotion: boolean; hush?: boolean }) {
  const w = useSyncExternalStore(viewport.sub, viewport.w, viewport.zero);
  const h = useSyncExternalStore(viewport.sub, viewport.h, viewport.zero);
  return (
    <div className={`ub-bgmap ${hush ? 'hush' : ''}`}>
      <StreetMap
        from="st-dominics"
        to="you"
        detail
        browse
        pinsOnly
        pad={{ left: Math.round(w * 0.4), top: Math.round(h * 0.3), right: Math.round(w * 0.06), bottom: Math.round(h * 0.1) }}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}

export default function StagePanel({ app, persona, reducedMotion }: Props) {
  const { where, onTrip, route, screen, hot, setHot, tripMode, facet } = app;
  /** The stop the car is passing on a ride. */
  const [pass, setPass] = useState<{ key: string; stop: StopId }>({ key: '', stop: 'you' });
  const ex = EXPLAIN[where];
  // a ride being requested: the same three steps the phone is showing
  const rideStep = useRideStep(screen.s === 'finding' ? `${screen.trip}:${app.driveNo}` : null, reducedMotion);

  let body;
  const browsing = where === 'search';
  // a sheet open in the phone (Reserve Ram, Riding with, Lost and found) takes over the panel, whatever is behind it
  const onMap = app.sheet ? null : (route ?? (browsing ? { from: 'st-dominics' as StopId, to: 'you' as StopId } : null));

  if (onMap) {
    /* ---------------------------------------------------------------- a map, and one thing said beside it */
    const { between, minutes } = routeBetween(onMap.from, onMap.to);
    const stops = [stop(onMap.from), ...between, stop(onMap.to)];
    const inDetails = screen.s === 'details' && !!onTrip;
    const quick = inDetails && tripMode === 'quick' && onTrip!.id !== 'idle-minutes';
    const own = inDetails && tripMode === 'full' ? ownStops(onTrip!) : [];
    const tale = own.length > 0;
    // the ride itself is the phone's: it names the drive, says when to skip it, and is told when the car arrives
    const driveKey = quick ? app.driveKey : null;
    const arrived = !!driveKey && app.driveDone === driveKey;
    const passing = quick && pass.key === driveKey ? stop(pass.stop) : null;
    // the full story: step 0 is the start of the trip, then one step for each of its own stops
    const at = tale ? (app.story.trip === onTrip!.id ? Math.min(app.story.i, own.length) : 0) : 0;
    const carAt = tale ? own[Math.max(0, at - 1)].id : null;
    const mapFrom = tale ? own[0].id : onMap.from;
    const mapTo = tale ? own[own.length - 1].id : onMap.to;

    // what is docked on the map (a ride or a story in progress), and what opens beside a place being pointed at
    let side: ReactNode = null;
    let pop: ReactNode = null;
    // a ride from "Ram, today" to one place takes the real road straight there; anything else is a stretch of Ram's whole road
    const rideId = onTrip && !(inDetails && tripMode === 'full') ? rideTo(onTrip) : null;
    const leg = rideId ? PLACE_GEO[rideId] : null;
    // where the ride ends, in words: a project ends at the institute it came out of
    const legTo = rideId && leg && onTrip ? (stop(rideId).name !== onTrip.name ? `To ${stop(rideId).name}, ${leg.city}` : leg.city === GEO_HOME.city ? `Across ${leg.city}` : `${GEO_HOME.city} to ${leg.city}`) : '';
    // what happened there, in order: the dots on the road to it
    const requesting = screen.s === 'finding' && !!onTrip;
    const legEvents = leg && onTrip ? rideEvents(onTrip) : [];
    if (requesting) {
      // nothing is laid over this side while the ride is requested: the steps are in the phone, and the phone alone is watched (Ram, 7 Dec 2026)
      side = null;
    } else if (leg && quick && !arrived && passing && legEvents.some((x) => x.id === passing.id)) {
      // on a real road, driving: the event the car has just passed
      const n = legEvents.findIndex((x) => x.id === passing.id) + 1;
      const tell = stopStory(passing.id);
      side = (
        <Brief label={`Now passing · ${n} of ${legEvents.length}`} bar={n / (legEvents.length + 1)} photo={stopPhoto(passing.id)} meta={when(passing)} name={STOP_TITLE[passing.id]} text={tell.body ? firstSentence(tell.body) : STOP_LINE[passing.id]} />
      );
    } else if (leg && quick && !arrived) {
      side = (
        <Brief label="On the way" photo={tripPhotos(onTrip!.id)[0]} meta={legTo} name={onTrip!.name} text={onTrip!.blurb} />
      );
    } else if (quick && !arrived) {
      // Quick ride, driving: the stop the car is passing
      const s = passing ?? stops[0];
      const n = stops.findIndex((x) => x.id === s.id) + 1;
      const tell = stopStory(s.id);
      side = (
        <Brief label={`Now passing · ${n} of ${stops.length}`} bar={n / stops.length} photo={stopPhoto(s.id)} meta={s.type === 'you' ? 'Now' : `${when(s)} · ${minLabel(minutesAway(s.when))} away`} name={STOP_TITLE[s.id]} text={tell.body ? firstSentence(tell.body) : undefined} />
      );
    } else if (quick) {
      // Quick ride, arrived: where the car is, and the way into the longer story
      side = (
        <Brief label="Arrived" photo={tripPhotos(onTrip!.id)[0]} name={onTrip!.name} text={onTrip!.blurb} />
      );
    } else if (tale) {
      // Full story: the car is parked at one stop, and this tells that stop
      const s = at > 0 ? own[at - 1] : null;
      const tell = s ? stopStory(s.id) : null;
      side = (
        <Brief
          label={`The full story · ${at} of ${own.length}`}
          bar={at / own.length}
          photo={s ? stopPhoto(s.id) : tripPhotos(onTrip!.id)[0]}
          meta={s ? (s.type === 'you' ? 'Now' : `${REROUTE[s.id] ? `${REROUTE[s.id]} · ` : ''}${when(s)} · ${minLabel(minutesAway(s.when))} away`) : undefined}
          name={tell ? tell.title : onTrip!.name}
          text={tell && s ? tell.body || STOP_LINE[s.id] : `${own.length} ${own.length === 1 ? 'stop' : 'stops'}, in the order they happened. Press Start in the phone: the car drives to each one and waits while you read.`}
        />
      );
    } else if (onTrip && inDetails) {
      // a trip with no stops of its own to drive through: the phone has the whole story
      side = <Brief label={tripMode === 'full' ? 'The full story' : 'Your destination'} name={onTrip.name} text={tripMode === 'full' ? 'The whole story is in the phone: the problem, the work and the receipt.' : onTrip.blurb} />;
    }

    // pointing at a place, on the map or in the phone's list: a card opens beside it, and closes when the pointer leaves
    const ps = hot && hot !== 'you' && !(quick && !arrived) ? stop(hot) : null;
    if (ps) {
      pop = <PlaceCard s={ps} />;
    }

    const landed = () => {
      if (!driveKey) return;
      app.setDriveDone(driveKey);
      // a ride started from a tile ends with what Ram did there, opened at full size
      if (onTrip && app.arrive === onTrip.id) app.landed(onTrip.id);
    };
    // a ride to one place: the map is in the phone, so this side is the road itself, a corridor with the stops on its walls
    // the ride through the whole story has no single road on a map: it is every stop, on the same walls
    const onWall = !!onTrip && (!!leg || onTrip.id === 'story') && (requesting || quick);
    body = onWall ? (
      <div className="ub-three">
        <div className="ub-mapbox cor-box">
          <Corridor trip={onTrip!} drive={driveKey} skip={app.driveSkip} waiting={requesting} near={rideStep === RIDE.steps.length - 1} arrived={arrived} reducedMotion={reducedMotion} onDone={landed} dock={requesting ? side : null} />
        </div>
      </div>
    ) : tale && onTrip!.id === 'story' ? (
      // the full story of the whole road: the same walls, one stop at a time as the phone steps through them
      <div className="ub-three">
        <div className="ub-mapbox cor-box">
          <Walk trip={onTrip!} stops={own} at={at} dock={side} />
        </div>
      </div>
    ) : (
      <div className="ub-three">
        <div className="ub-mapbox">
          <StreetMap
            ride={leg ? onTrip : null}
            from={mapFrom}
            to={mapTo}
            carAt={carAt}
            hoverCard={pop}
            dock={side}
            pad={side ? { left: 300 } : undefined}
            detail
            browse={browsing}
            hot={hot}
            onHot={setHot}
            drive={driveKey}
            skip={app.driveSkip}
            onPass={(id) => driveKey && setPass({ key: driveKey, stop: id })}
            onDone={landed}
            searching={requesting && rideStep === 0}
            zoomOnCar={(requesting && rideStep >= RIDE.confirmedAt) || (quick && !arrived)}
            reducedMotion={reducedMotion}
          />
          {!tale && (
            <p className="ub-mapbox-sum">
              {browsing ? (
                'Point at any place to see what it was. To go there, use the phone.'
              ) : leg ? (
                <>
                  <b>Real streets</b>
                  {legTo}
                </>
              ) : (
                <>
                  <b>{minLabel(minutes)}</b>
                  {stops.length} stops, start to finish
                </>
              )}
            </p>
          )}
        </div>
      </div>
    );
  } else if (where === 'home') {
    /* ---------------------------------------------------------------- nothing tapped yet: the arrival, and Ram at a glance */
    body = (
      <div className="ub-home map">
        {/* one line over the map of every company and institute, which lies behind the whole page (see HomeMap; Ram, 7 Dec 2026. The board of case-study sheets stood here before) */}
        <div className="ub-map-title">
          <h3>{STAGE.headline}</h3>
          <p className="ub-home-cue">
            <span className="ub-hand" aria-hidden="true" />
            {STAGE.cue}
          </p>
        </div>
      </div>
    );
  } else if (where === 'idea') {
    /* ---------------------------------------------------------------- the idea for Uber: a narrated film; the phone is its remote */
    body = <IdeaFilm playing={app.ideaPlay} seek={app.ideaSeek} onChapter={app.setIdeaStep} onPlaying={app.setIdeaPlay} />;
  } else if (where === 'reserve') {
    body = (
      <div className="ub-home meet">
        <div className="ub-home-copy">
          <h3>{RESERVE.title}</h3>
          <p>{RESERVE.line}</p>
          <p className="ub-mail">{PROFILE.email}</p>
          <p className="ub-home-cue">
            <Icon name="back" size={20} w={2.4} />
            Email, LinkedIn and copy are in the phone.
          </p>
        </div>
        <MeetPicker />
      </div>
    );
  } else if (where === 'account') {
    /* ---------------------------------------------------------------- About Ram */
    const f = ABOUT.facets.find((x) => x.id === facet) ?? ABOUT.facets[0];
    body = (
      <div className="ub-abt three">
        <div className="ub-abt-intro">
          <h3>{ABOUT.hello}</h3>
          <div>
            {ABOUT.intro.map((x) => (
              <p key={x}>{x}</p>
            ))}
          </div>
        </div>
        <ul className="ub-tabs" aria-label="The sides of Ram">
          {ABOUT.facets.map((x) => (
            <li key={x.id} aria-current={x.id === f.id ? 'true' : undefined} className={`it ${x.id === f.id ? 'on' : ''}`}>
              {x.label}
            </li>
          ))}
        </ul>
        {/* the side in pictures, tall like reels: scroll sideways through them. A reel plays Ram's own video when he has sent one */}
        <ul className="ub-reels" key={f.id} aria-label={`${f.label}, in pictures`} tabIndex={0}>
          {f.reels.map((r, i) => {
            const s = r.stop ? stop(r.stop) : null;
            const own = r.stop ? stopPhoto(r.stop) : null;
            const title = r.title ?? (r.stop ? stopStory(r.stop).title : '') ?? '';
            const ph: Photo | null = r.photo ? { src: r.photo, alt: title, caption: title } : own;
            return (
              <li key={r.id ?? r.stop} className={r.whole && ph ? 'whole' : undefined} style={{ ['--n' as string]: i }}>
                {/* a wide picture is shown whole: the same picture, blurred, fills the rest of the tall tile */}
                {r.whole && ph && !r.video && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="ub-reel-back" src={ph.src} alt="" aria-hidden="true" decoding="async" />
                )}
                {r.video ? (
                  <video src={r.video} poster={ph?.src} muted loop playsInline autoPlay={!reducedMotion} preload="metadata" />
                ) : ph ? (
                  <Shot photo={ph} eager />
                ) : (
                  // no photo yet: the tile says so, as the ride's wall does
                  <i className="ub-reel-owed">{RIDE.owedPhoto}</i>
                )}
                <span>
                  {(s || r.year) && <small>{r.year ?? s?.when.slice(0, 4)}</small>}
                  <b>{title || s?.name}</b>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  } else if (where === 'switch') {
    body = (
      <ul className="ub-plist" aria-label="Riding with">
        {PERSONAS.map((p) => (
          <li key={p.id} aria-current={p.id === persona ? 'true' : undefined} className={`it ${p.id === persona ? 'on' : ''}`}>
            <b>{p.label}</b>
            <span>{p.card.line}</span>
            {p.id === persona && <Icon name="check" size={22} w={2.6} />}
          </li>
        ))}
      </ul>
    );
  } else if (where === 'activity') {
    /* ---------------------------------------------------------------- Experience: a timeline, newest first, with what comes next on top */
    const next = getTrip(ACTIVITY.upcomingTrip);
    // the whole time at a place, from its oldest role's start to its newest role's end
    const span = (j: (typeof EXPERIENCE)[number]) => {
      const first = j.roles[j.roles.length - 1].when.split(' to ')[0];
      const last = j.roles[0].when.split(' to ').pop()!;
      return first === last ? first : `${first} to ${last}`;
    };
    body = (
      <ol className="ub-tl">
        <li className="next" style={{ ['--i' as string]: 0 }}>
          <span className="ub-tl-when">{ACTIVITY.upcoming}</span>
          <span className="ub-tl-node" aria-hidden="true">
            <Icon name="arrow" size={16} w={2.6} />
          </span>
          <div className="ub-tl-card">
            <span className="ub-tl-main">
              <b>{next.name}</b>
              <small>{next.sub}</small>
            </span>
          </div>
        </li>
        {EXPERIENCE.map((j, i) => (
          <li key={j.company} style={{ ['--i' as string]: i + 1 }}>
            <span className="ub-tl-when">{span(j)}</span>
            <span className="ub-tl-node" aria-hidden="true">
              {j.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={j.logo} alt="" width={44} height={44} loading="lazy" decoding="async" />
              ) : (
                <Pict name={j.icon} size={24} />
              )}
            </span>
            <div className="ub-tl-card">
              <span className="ub-tl-main">
                <b>{j.company}</b>
                <small>{j.what}</small>
                <span className="ub-tl-roles">
                  {j.roles.map((r) => (
                    <span key={r.title}>
                      <i aria-hidden="true" />
                      <b>{r.title}</b>
                      <em>{r.when}</em>
                    </span>
                  ))}
                </span>
              </span>
              <span className="ub-tl-side">
                {j.result && <span className="ub-tl-res">{j.result}</span>}
              </span>
            </div>
          </li>
        ))}
      </ol>
    );
  } else if (where === 'services') {
    /* ---------------------------------------------------------------- Services: Ram, with his skills arced over him */
    body = <Skills reducedMotion={reducedMotion} />;
  } else {
    /* ---------------------------------------------------------------- a grid of trips for this screen */
    const lists: Partial<Record<typeof where, TripId[]>> = {
      shipped: SHIPPED,
    };
    const ids = lists[where] ?? [];
    body = (
      <>
        {where === 'inbox' && (
          <div className="ub-recs">
            {RECOMMENDATIONS.map((m) =>
              m.card ? (
                // the recommendation as LinkedIn shows it: Ram's own screenshot of the card
                // eslint-disable-next-line @next/next/no-img-element
                <img key={m.from} className="ub-rec-shot" src={m.card} alt={`LinkedIn recommendation from ${m.from}, ${m.who}: ${m.text}`} decoding="async" />
              ) : (
              <blockquote key={m.from} className="ub-say rec">
                <p>{m.text}</p>
                <footer>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {m.face && <img src={m.face} alt="" width={112} height={112} decoding="async" />}
                  <b>{m.from}</b>
                  <span>{m.who}</span>
                  <small>LinkedIn, {m.when}</small>
                </footer>
              </blockquote>
              )
            )}
          </div>
        )}
        {where === 'lost' &&
          LOST_PARTS.map((x) => (
            <blockquote key={x.heading} className="ub-say">
              <footer>{x.heading}</footer>
              <p>{x.text}</p>
            </blockquote>
          ))}
        {where === 'shipped' ? (
          // the projects, as sheets of paper taped up: a sheet opens the project's details, its tag opens the live site
          <div className="ub-board projects">
            <ul className="ub-sheets">
              {ids.map((id, i) => {
                const t = getTrip(id);
                const photo = tripPhotos(id)[0];
                const site = PROJECT_SITE[id];
                return (
                  <li key={id} style={{ ['--n' as string]: i, ['--tilt' as string]: `${[-1.1, 0.8, 0.9, -0.7][i % 4]}deg` }}>
                    <button type="button" onClick={() => app.setProject(id)} aria-label={`${t.name}: open the details`}>
                      <span className={`ub-sheet-pic ${photo?.contain ? 'whole' : ''}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {photo ? <img src={photo.src} alt="" decoding="async" /> : <Mark id={id} size={64} />}
                      </span>
                      <span className="ub-sheet-top">
                        <b>{t.name}</b>
                        <em>{t.pickup}</em>
                      </span>
                      <span className="ub-sheet-sub">{t.sub}</span>
                      {t.result && (
                        <span className="ub-sheet-num">
                          <b>{t.result.value}</b>
                          <small>{t.result.sub}</small>
                        </span>
                      )}
                      <i>
                        Open details <Icon name="chevRight" size={14} w={2.6} />
                      </i>
                    </button>
                    {site && (
                      <a className="ub-sheet-site" href={site.href} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${t.name} at ${site.label}, in a new tab`}>
                        {site.label} <Icon name="arrow" size={14} w={2.4} />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="ub-grid">
            {ids.map((id, i) => (
              <Tile key={id} t={getTrip(id)} i={i} />
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <section className="ub-panel" aria-label="What the phone is showing">
      {/* on Home the board has the panel to itself, also while a route sheet is up in the phone: the caption squeezed the sheets (Ram, 5 Dec 2026) */}
      {!(where === 'home' && (!app.sheet || app.sheet === 'route')) && (
        <>
      <header className="ub-cap">
        <div className="ub-cap-top">
          {where !== 'inbox' && where !== 'services' && <p className="ub-kicker">{STAGE.nowShowing}</p>}
        </div>
        <div className="ub-cap-row" key={where}>
          <h2 aria-live="polite">
            {ex.title}
            {onTrip && !app.sheet && <span> · {onTrip.name}</span>}
          </h2>
          {where !== 'inbox' && where !== 'services' && (
            <p className="ub-cap-say">
              <b>In Uber:</b> {ex.uber}. <b>Here:</b> {ex.here}
            </p>
          )}
        </div>
      </header>
        </>
      )}
      <div className={`ub-panel-body w-${where}`} key={!app.sheet && (route || where === 'search') ? 'map' : where}>
        {body}
      </div>
    </section>
  );
}
