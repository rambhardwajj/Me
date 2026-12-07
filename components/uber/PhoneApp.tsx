'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { PROFILE } from '@/lib/data';
import {
  ABOUT,
  ACCOUNT,
  EXPERIENCE,
  ACTIVITY,
  CHAPTERS,
  HOME,
  IDEA,
  GUIDE,
  INBOX_SOURCE,
  RECOMMENDATIONS,
  EXPLAIN,
  ownStops,
  STOP_LINE,
  routeOf,
  monthLabel,
  LOST_PARTS,
  LOST_READY,
  LOGO,
  NOW_LABEL,
  PERSONAS,
  PLACES,
  REROUTES,
  RESERVE,
  RIDE,
  SEARCH,
  SERVICES,
  SHIPPED,
  STOPS,
  TEARDOWN,
  TILES,
  TRIBUTE,
  TRIBUTE_LONG,
  TRIPS,
  minLabel,
  minutesAway,
  stop,
  trip as getTrip,
  tripMinutes,
  type PersonaId,
  type Stop,
  type StopId,
  type Trip,
  type TripId,
} from '@/lib/uber';
import { routeBetween } from './LifeMap';
import { Icon, Pict, Solid } from './icons';
import Mark from './Mark';
import { IdeaGraphic } from './IdeaGraphics';
import StreetMap from './StreetMap';
import { rideMs } from './Corridor';
import { requestMs, useRideStep } from './useRideStep';
import { setGuideSeen, useGuideSeen } from './guide';

/** The logo the tutorial's finger taps first. */
const GUIDE_PICK = 'ciena';
import { FILM_CAPTIONS, FILM_POSTER, FILM_SRC } from './IdeaFilm';

/** The parts of the written teardown that the chapters do not already cover. */
const IDEA_MORE = ['What I saw', 'Why me', 'What exists already'];
import type { HomeTab, Mode, Ride, Sheet, Tab } from './useRide';
import { PORTRAIT, stopPhoto, stopStory, tripPhotos, type Photo } from '@/lib/uber-photos';
import { PROPOSAL_HREF, caseHref, hasCase } from '@/lib/uber-cases';


export type PhoneHandle = {
  /** Move keyboard focus into the app. */
  focus: () => void;
};

type Props = {
  persona: PersonaId;
  onPersona: (p: PersonaId) => void;
  dark: boolean;
  onDark: (dark: boolean) => void;
  /** Where the visitor is in the app. The page owns it, so the panel beside the phone shows the same moment. */
  app: Ride;
  reducedMotion: boolean;
  /** The phone is the thing in front of the visitor: on a laptop, once the scroll has brought it to the centre. */
  live: boolean;
  /** Laptop layout: the panel beside the phone shows the map, and the phone holds every control for it. */
  desk: boolean;
};

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'services', label: 'Services', icon: 'grid' },
  { id: 'activity', label: 'Experience', icon: 'receipt' },
  { id: 'account', label: 'About', icon: 'user' },
];

/** How much of a lowered sheet stays in view: the handle and its title. */
const SHEET_PEEK = 84;

/**
 * The handle at the top of a sheet. Drag it down to lower the sheet and see the map, drag it up to raise it again;
 * a tap switches between the two. While the finger is down the sheet follows it directly; on release it settles
 * once it has been pulled far enough to mean it. On a pop-up sheet, lowering it closes it.
 */
function Grab({ low, onLow }: { low: boolean; onLow: (low: boolean) => void }) {
  const drag = useRef<{ y: number; base: number; max: number; at: number; moved: boolean; k: number } | null>(null);
  const sheetOf = (el: HTMLElement) => el.closest<HTMLElement>('.rp-sheet');
  const end = (el: HTMLElement, cancel = false) => {
    const d = drag.current;
    const sheet = sheetOf(el);
    drag.current = null;
    if (!d || !sheet) return;
    sheet.classList.remove('dragging');
    sheet.style.removeProperty('--drag');
    if (cancel) return;
    // a pull of about a thumb's width in either direction is enough to switch
    onLow(d.moved ? (low ? d.at > d.max - 56 : d.at > 56) : !low);
  };
  return (
    <button
      type="button"
      className="rp-grab-btn"
      aria-label={low ? 'Raise this sheet' : 'Lower this sheet'}
      aria-expanded={!low}
      onPointerDown={(e) => {
        const sheet = sheetOf(e.currentTarget);
        if (!sheet || e.button > 0) return;
        const k = sheet.getBoundingClientRect().width / (sheet.offsetWidth || 1) || 1;
        const max = Math.max(0, sheet.offsetHeight - SHEET_PEEK);
        const base = low ? max : 0;
        drag.current = { y: e.clientY, base, max, at: base, moved: false, k };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {}
        sheet.classList.add('dragging');
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        const sheet = sheetOf(e.currentTarget);
        if (!d || !sheet) return;
        const dy = (e.clientY - d.y) / d.k;
        if (Math.abs(dy) > 4) d.moved = true;
        d.at = Math.max(0, Math.min(d.max, d.base + dy));
        sheet.style.setProperty('--drag', `${d.at}px`);
      }}
      onPointerUp={(e) => end(e.currentTarget)}
      onPointerCancel={(e) => end(e.currentTarget, true)}
      // a mouse or finger is handled above; the keyboard gets the same switch from Enter and Space
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        onLow(!low);
      }}
    >
      <span className="rp-grab" aria-hidden="true" />
    </button>
  );
}

function Tribute({ className = 'rp-tribute', onReserve }: { className?: string; onReserve?: () => void }) {
  return (
    <p className={className}>
      {TRIBUTE}
      {onReserve && (
        <>
          {' '}
          <button type="button" className="rp-tribute-reserve" onClick={onReserve}>
            {RESERVE.title}
          </button>
        </>
      )}
    </p>
  );
}

/** A photo that steps aside if it cannot load. */
function Thumb({ photo, className = 'rp-thumb' }: { photo: Photo; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`${className} ${photo.contain ? 'contain' : ''}`} src={photo.src} alt={photo.alt} width={336} height={216} loading="lazy" decoding="async" onError={(e) => (e.currentTarget.style.display = 'none')} />;
}

/** The photos of a trip, as a strip to swipe through. */
function Photos({ photos }: { photos: Photo[] }) {
  if (!photos.length) return null;
  return (
    <div className="rp-photos" tabIndex={photos.length > 2 ? 0 : undefined} role="group" aria-label="Photos from this trip">
      {photos.map((p) => (
        <figure key={p.src}>
          <Thumb photo={p} className="rp-photo" />
          <figcaption>{p.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/** The two ends of a trip as a route box: a dot, a line and a square. */
function Ends({ a, b, onSwap }: { a: ReactNode; b: ReactNode; onSwap?: () => void }) {
  return (
    <div className="rp-ends">
      <div className="rp-ends-rail" aria-hidden="true">
        <i />
        <b />
        <i className="sq" />
      </div>
      <div className="rp-ends-text">
        {a}
        {b}
      </div>
      {onSwap && (
        <button type="button" className="rp-ends-swap" aria-label="Swap start and destination" onClick={onSwap}>
          <Icon name="swap" size={20} w={2} />
        </button>
      )}
    </div>
  );
}

/** Every stop on the road between two places, in travel order. `full` adds the achievements between the places. */
function StopList({ from, to, full, onOpen, onHot }: { from: StopId; to: StopId; full: boolean; onOpen?: (id: TripId) => void; onHot?: (id: StopId | null) => void }) {
  const { between } = routeBetween(from, to);
  const all = [stop(from), ...between, stop(to)].filter((s) => full || s.type !== 'dot');
  const forward = minutesAway(stop(from).when) >= minutesAway(stop(to).when);
  return (
    <ol className="rp-stops">
      {all.map((s) => {
        const turn = forward ? REROUTES.find((r) => r.before === s.id) : undefined;
        const photo = stopPhoto(s.id);
        const body = (
          <>
            <span className={`rp-stop-mark ${s.type}`} aria-hidden="true" />
            <span className="rp-stop-text">
              <b>{s.name}</b>
              {s.note && <small>{s.note}</small>}
            </span>
            <span className="rp-stop-min">{s.type === 'you' ? 'Now' : minLabel(minutesAway(s.when))}</span>
            {photo && <Thumb photo={photo} />}
          </>
        );
        return (
          <li key={s.id} onMouseEnter={() => onHot?.(s.id)} onMouseLeave={() => onHot?.(null)}>
            {turn && <span className="rp-reroute">{turn.text}</span>}
            {onOpen && s.type !== 'you' ? (
              <button type="button" className="rp-stop" onClick={() => onOpen(s.trip)}>
                {body}
              </button>
            ) : (
              <span className="rp-stop">{body}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * The three views at the top of Home. One underline slides from the old tab to the new one.
 * The line is placed from the active button's own position, so it stays right at every width.
 */
function TopTabs({ active, onPick }: { active: HomeTab; onPick: (t: HomeTab) => void }) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = nav.current;
    if (!el) return;
    const place = () => {
      const on = el.querySelector<HTMLElement>('button.on');
      if (!on) return;
      el.style.setProperty('--tab-x', `${on.offsetLeft}px`);
      el.style.setProperty('--tab-w', `${on.offsetWidth}px`);
    };
    place();
    if (!el.hasAttribute('data-slide')) el.setAttribute('data-slide', '');
    // the first placement must not slide in from the corner
    const raf = requestAnimationFrame(() => el.setAttribute('data-slide', 'on'));
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [active]);
  return (
    <nav className="rp-toptabs" aria-label="Views" ref={nav}>
      {(
        [
          ['ram', 'car'],
          ['shipped', 'box'],
          ['journey', 'road'],
        ] as [HomeTab, string][]
      ).map(([id, icon]) => (
        <button key={id} type="button" className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined} onClick={() => onPick(id)}>
          <Solid name={icon} size={26} />
          <span>{HOME.tabs[id]}</span>
        </button>
      ))}
    </nav>
  );
}

const PhoneApp = forwardRef<PhoneHandle, Props>(function PhoneApp({ persona, onPersona, dark, onDark, app, reducedMotion, live, desk }, ref) {
  const { stack, setStack, screen, homeTab, setHomeTab, sheet, mode, setMode, journey, setJourney, setEnd, swapEnds, moves, step, push, back, goTab, closeSheet, ride } = app;
  const [query, setQuery] = useState('');
  /** Plan your ride with its two ends swapped: the ride then ends at Ram today. */
  const [flipped, setFlipped] = useState(false);
  const [shortcut, setShortcut] = useState<null | 'experience' | 'wins'>(null);
  const [seen, setSeen] = useState<TripId[]>([]);
  /** The Inbox has been opened: the unread badge on Account goes. */
  const [inboxRead, setInboxRead] = useState(false);
  const [strip, setStrip] = useState(true);
  const [toast, setToast] = useState('');
  const [copied, setCopied] = useState(false);
  /** The drive whose last stretch has begun: the phone says "Arriving now". */
  const [arriving, setArriving] = useState('');
  /** True once "Finding your experience" has played in full; later rides find faster. */

  const root = useRef<HTMLDivElement>(null);

  // the tutorial: which Home step it is on. It ends only when the visitor skips or finishes it
  const seenGuide = useGuideSeen();
  const [guideStep, setGuideAt] = useState(0);
  // after a first ride, Home's tutorial carries on from its second step: the first one (tap a logo) is done
  const guideAt = app.driveNo > 0 ? Math.max(guideStep, 1) : guideStep;

  const who = PERSONAS.find((p) => p.id === persona)!;

  const openInbox = () => {
    setInboxRead(true);
    push({ s: 'inbox' });
  };
  const openSheet = (sh: Exclude<Sheet, null>) => {
    setCopied(false);
    app.openSheet(sh);
  };
  const reserveHere = () => openSheet('reserve');
  const confirm = (id: TripId, as: Mode = mode) => {
    step();
    setSeen((v) => (v.includes(id) ? v : [...v, id]));
    setStack((st) => [...st.slice(0, -1), { s: 'finding', trip: id, mode: as }]);
  };

  useImperativeHandle(ref, () => ({ focus: () => root.current?.querySelector<HTMLElement>('[data-first]')?.focus({ preventScroll: true }) }), []);

  // the request: finding a driver, connecting, confirmed. Then the trip opens and the car sets off
  const waiting = app.rideWaiting;
  const rideStep = useRideStep(screen.s === 'finding' ? `${screen.trip}:${app.driveNo}` : null, reducedMotion);
  /** Confirmed, and waiting for the visitor to start the car. */
  const ready = waiting && screen.s === 'finding' && rideStep === RIDE.steps.length - 1;
  useEffect(() => {
    if (screen.s !== 'finding' || waiting) return;
    const { trip, mode: m } = screen;
    const t = setTimeout(() => {
      step();
      setStack((st) => [...st.slice(0, -1), { s: 'details', trip, mode: m }]);
    }, requestMs(reducedMotion));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, waiting]);

  // after a screen change the keyboard continues from the new screen's first control
  const key = screen.s === 'tab' ? `tab-${screen.tab}` : screen.s === 'search' || screen.s === 'inbox' || screen.s === 'idea' ? screen.s : `${screen.s}-${screen.trip}`;
  /** The row of the route sheet that is open to its one line. */
  const [routeOpen, setRouteOpen] = useState('');
  /** A ride sheet the visitor has dragged down, remembered for that screen only. */
  const [lowered, setLowered] = useState('');
  const low = lowered === key;
  const setLow = (v: boolean) => setLowered(v ? key : '');
  useEffect(() => {
    if (moves) root.current?.querySelector<HTMLElement>('.rp-screen [data-first]')?.focus({ preventScroll: true });
  }, [moves]);


  useEffect(() => {
    if (sheet) root.current?.querySelector<HTMLElement>('.rp-sheet.modal [data-first]')?.focus({ preventScroll: true });
  }, [sheet]);

  // "Open to PM roles" says its piece and leaves, so it never sits over the tiles
  useEffect(() => {
    if (!strip) return;
    const t = setTimeout(() => setStrip(false), 5000);
    return () => clearTimeout(t);
  }, [strip]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: 'Ram for Uber: a portfolio', url });
      else {
        await navigator.clipboard.writeText(url);
        setToast('Link copied');
      }
    } catch {
      /* the share sheet was closed */
    }
  };
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
    } catch {
      setToast('Select the address to copy it');
    }
  };

  // pointing at (or tabbing to) a destination tells the page: a thought cloud of its photos opens beside the phone,
  // and the place lights up on the map. The same photos are in every Trip details sheet.
  const peeks = (id: TripId) => {
    const show = (e: React.SyntheticEvent<HTMLElement>) => {
      const box = root.current;
      if (!box) return;
      const icon = e.currentTarget.querySelector('.rp-tile-art, .rp-recent-ico, .rp-prod-art, .rp-place-when') ?? e.currentTarget;
      const r = icon.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const scale = b.width / box.offsetWidth || 1;
      app.setLook(id);
      app.setGlow(id);
      if (tripPhotos(id).length) app.setPeek({ trip: id, x: (r.left + r.width / 2 - b.left) / scale, y: (r.top + r.height / 2 - b.top) / scale });
    };
    const hide = () => {
      app.setPeek(null);
      app.setLook(null);
      app.setGlow(null);
    };
    return { onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide };
  };

  /* The route sheet takes one step of the browser's history, so the Back button closes it instead of leaving the page. */
  const openRoute = (id: TripId) => {
    // the idea and the whole story are not chapters with a route: they keep their own way in
    if (id === 'idle-minutes' || id === 'story') return app.driveTo(id);
    setRouteOpen('');
    window.history.pushState({ ...window.history.state, rpRoute: true }, '');
    app.openRoute(id);
  };
  /** Close whatever sheet is up. For the route sheet that means stepping back, and the listener below does the closing. */
  const shut = () => (sheet === 'route' && window.history.state?.rpRoute ? window.history.back() : closeSheet());
  useEffect(() => {
    if (sheet !== 'route') return;
    const onPop = () => closeSheet();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [sheet, closeSheet]);
  /** From the route sheet into the ride itself. */
  const openFromRoute = (id: TripId) => {
    // the ride takes over the sheet's step of history (see useRideUrl), so Back from the ride returns to Home
    app.driveTo(id);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    if (sheet) shut();
    else if (stack.length > 1) back();
  };

  /* ---------------------------------------------------------------- pieces shared by screens */

  const tabBar = (active: Tab) => (
    <nav className="rp-tabbar" aria-label="Main" data-guide-at="tabs">
      {TABS.map((t) => (
        <button key={t.id} type="button" className={t.id === active ? 'on' : ''} aria-current={t.id === active ? 'page' : undefined} onClick={() => goTab(t.id)}>
          {t.id === 'account' && !inboxRead && <i className="rp-unread" aria-hidden="true" />}
          <Solid name={t.icon} />
          <span>
            {t.label}
            {t.id === 'account' && !inboxRead && <span className="sr"> ({RECOMMENDATIONS.length} unread LinkedIn reviews)</span>}
          </span>
        </button>
      ))}
    </nav>
  );

  const minutesOf = (t: Trip) => {
    const m = tripMinutes(t);
    return m === null ? null : minLabel(m);
  };

  /* ---------------------------------------------------------------- Home */

  // Ram's own order: where he worked on the first row, where he studied on the second
  const tiles = TILES;
  const lead = getTrip(who.lead);

  const homeRam = (
    <>
      <div className="rp-where" data-guide-at="where">
        <button type="button" className="rp-where-go" onClick={() => push({ s: 'search' })}>
          <Icon name="search" size={22} w={2.2} />
          {HOME.where}
        </button>
        <button type="button" className="rp-where-later" onClick={() => openSheet('reserve')} aria-label={RESERVE.title}>
          <Solid name="calendar" size={17} />
          {HOME.reserve}
        </button>
      </div>

      <button type="button" className="rp-recent" onClick={() => app.driveTo(lead.id)} {...peeks(lead.id)}>
        <span className="rp-recent-ico">
          <Icon name="clock" />
        </span>
        <span className="rp-recent-text">
          <b>{lead.name}</b>
          <small>{lead.sub}</small>
        </span>
        <span className="rp-recent-go">
          <Icon name="chevRight" size={16} w={2.2} />
        </span>
      </button>

      <h2 className="rp-h2">{HOME.forYou}</h2>
      <div className="rp-tiles" data-guide-at="tiles">
        {tiles.map(({ trip: id, badge, label }) => {
          const t = getTrip(id);
          return (
            <button key={id} type="button" className={`rp-tile ${id === GUIDE_PICK ? 'pick' : ''} ${app.glow === id ? 'lit' : ''}`} onClick={() => openRoute(id)} {...peeks(id)}>
              <span className="rp-tile-art">
                {badge && <span className="rp-badge">{badge}</span>}
                <Mark id={id} />
              </span>
              <span className="rp-tile-name">{label ?? t.name}</span>
            </button>
          );
        })}
      </div>

      <h2 className="rp-h2 elevate">{HOME.elevate}</h2>
      <div className="rp-cards" data-guide-at="cards">
        <button type="button" className="rp-card" onClick={() => ride('idle-minutes')}>
          <span className="rp-card-art">
            <svg aria-hidden="true" viewBox="0 0 268 132">
              <rect className="art-land" width="268" height="132" />
              <path className="art-hill" d="M-10 132C40 60 90 40 134 40s94 20 144 92z" />
              <rect x="100" y="22" width="68" height="96" rx="9" fill="#111" />
              <rect x="106" y="30" width="56" height="80" rx="4" fill="#fff" />
              <path d="M113 44h42M113 56h30M113 68h42" stroke="#C9CED8" strokeWidth="4" strokeLinecap="round" />
              <rect x="113" y="84" width="42" height="16" rx="8" fill="#276EF1" />
              <circle cx="52" cy="96" r="14" fill="#FFC043" />
              <path d="M46 96l4 4 8-9" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <b>{getTrip('idle-minutes').name}</b>
          <small>{getTrip('idle-minutes').sub}</small>
        </button>
        <button type="button" className="rp-card" onClick={() => ride('story')}>
          <span className="rp-card-art">
            <svg aria-hidden="true" viewBox="0 0 268 132">
              <rect className="art-land" width="268" height="132" />
              <path className="art-street" d="M0 40H268M0 92H268M70 0V132M170 0V132" strokeWidth="7" />
              <path className="art-route" d="M-10 108H70V66H170V30H280" strokeWidth="5" fill="none" strokeLinejoin="round" />
              <circle className="art-node" cx="70" cy="108" r="7" strokeWidth="4" />
              <circle className="art-node" cx="170" cy="66" r="7" strokeWidth="4" />
              <rect className="art-pin" x="204" y="20" width="20" height="20" rx="4" />
              <rect className="art-eye" x="211" y="27" width="6" height="6" />
            </svg>
          </span>
          <b>{getTrip('story').name}</b>
          <small>{getTrip('story').sub}</small>
        </button>
      </div>
    </>
  );

  const homeShipped = (
    <>
      <h2 className="rp-h2 first">Projects</h2>
      <p className="rp-lede">Projects Ram founded or co-founded. Tap one to ride there, or open its details.</p>
      <div className="rp-rows">
        {SHIPPED.map((id) => {
          const t = getTrip(id);
          return (
            <div key={id} className="rp-prodrow">
              <button type="button" className="rp-prod" onClick={() => app.driveTo(id)} {...peeks(id)}>
                <span className="rp-prod-art">
                  <Mark id={id} size={40} />
                </span>
                <span className="rp-prod-text">
                  <b>{t.name}</b>
                  <small>{t.sub}</small>
                </span>
                {t.result && <span className="rp-pill">{t.result.value}</span>}
              </button>
              <button type="button" className="rp-prod-info" onClick={() => app.setProject(id)} aria-label={`Everything about ${t.name}`}>
                Details
              </button>
            </div>
          );
        })}
      </div>
    </>
  );

  const jr = routeBetween(journey.from, journey.to);
  const jTrip = app.journeyTrip;

  const homeJourney = (
    <>
      <div className="rp-jmap">
        <StreetMap from={journey.from} to={journey.to} onPick={(id) => setEnd('to', id)} controls hot={app.hot} reducedMotion={reducedMotion} />
      </div>
      <div className="rp-jcard">
        <p className="rp-kicker">Trip selected</p>
        <Ends
          onSwap={swapEnds}
          a={
            <label>
              <span className="sr">From</span>
              <select value={journey.from} onChange={(e) => setEnd('from', e.target.value as StopId)}>
                {PLACES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.type === 'you' ? `Ram, ${NOW_LABEL}` : p.name}
                  </option>
                ))}
              </select>
            </label>
          }
          b={
            <label>
              <span className="sr">To</span>
              <select value={journey.to} onChange={(e) => setEnd('to', e.target.value as StopId)}>
                {PLACES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.type === 'you' ? `Ram, ${NOW_LABEL}` : p.name}
                  </option>
                ))}
              </select>
            </label>
          }
        />
        <p className="rp-jsum" aria-live="polite">
          {jr.minutes} minutes, {jr.between.length + 2} stops from start to finish. One minute on this map is one month of Ram’s life.
        </p>
        <button type="button" className="rp-btn pill primary rp-jgo" onClick={() => ride(jTrip)}>
          <Solid name="car" size={22} />
          {getTrip(jTrip).name}
          <Icon name="chevRight" size={20} w={2.6} />
        </button>
        <h3 className="rp-h3">On the way</h3>
        <StopList from={journey.from} to={journey.to} full onOpen={ride} onHot={app.setHot} />
        <p className="rp-legend">Square pins are places Ram belonged to. Dots are what he did there. Tap a pin to set the destination.</p>
      </div>
    </>
  );

  /** The guide is up: first visit, the phone in front of the visitor, Home as it opens, nothing over it. */
  const guiding = live && !seenGuide && screen.s === 'tab' && screen.tab === 'home' && homeTab === 'ram' && !sheet;
  const guide = GUIDE.steps[Math.min(guideAt, GUIDE.steps.length - 1)];
  /** The tutorial during a ride: which moment it is, and so which card and which finger show. */
  const coachAt: 'finding' | 'start' | 'driving' | 'arrived' | null =
    !live || seenGuide || sheet
      ? null
      : screen.s === 'finding'
        ? ready
          ? 'start'
          : 'finding'
        : screen.s === 'details' && screen.mode === 'quick'
          ? app.driveKey && app.driveDone !== app.driveKey
            ? 'driving'
            : 'arrived'
          : null;
  const coach = coachAt ? GUIDE.ride[coachAt] : null;
  const guideTo = (n: number) => {
    setGuideAt(n);
    // bring the part it points to to the middle of the phone's own scroll area. Only that area moves, never the page;
    // sizes are divided by the phone's scale, since on a laptop the phone is drawn smaller than its own pixels
    const sc = root.current?.querySelector<HTMLElement>('.rp-scroll');
    const el = root.current?.querySelector<HTMLElement>(`[data-guide-at="${GUIDE.steps[n].at}"]`);
    if (!sc || !el || !sc.contains(el)) return;
    const a = sc.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    const scale = a.height / sc.offsetHeight || 1;
    sc.scrollTo({ top: sc.scrollTop + (b.top - a.top) / scale - (sc.clientHeight - b.height / scale) / 2, behavior: reducedMotion ? 'instant' : 'smooth' });
  };

  const home = (
    <>
      {/* Home has its own Reserve button beside "Where to?", so the line above it does not repeat one */}
      <Tribute />
      <div className="rp-top">
        <button type="button" className="rp-switch" data-first onClick={() => openSheet('switch')} aria-haspopup="dialog">
          <i className="rp-loc" aria-hidden="true" />
          <span className="sr">Riding with </span>
          {who.label}
          <Icon name="chevDown" size={16} w={2.2} />
        </button>
        <button type="button" className={`rp-inboxlink ${inboxRead ? '' : 'new'}`} onClick={() => openInbox()}>
          <span className="rp-inboxlink-ico">
            <Icon name="bell" />
            {!inboxRead && <i aria-hidden="true">{RECOMMENDATIONS.length}</i>}
          </span>
          Inbox
          {!inboxRead && <span className="sr">, {RECOMMENDATIONS.length} unread LinkedIn reviews</span>}
        </button>
      </div>
      <TopTabs active={homeTab} onPick={setHomeTab} />
      <div className={`rp-scroll swap ${homeTab === 'journey' ? 'flush' : ''}`} key={homeTab}>{homeTab === 'ram' ? homeRam : homeTab === 'shipped' ? homeShipped : homeJourney}</div>
      {strip && !guiding && homeTab === 'ram' && (
        <div className="rp-strip">
          <i aria-hidden="true" />
          <span>{HOME.availability}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setStrip(false)}>
            <Icon name="x" size={16} />
          </button>
        </div>
      )}
      {tabBar('home')}
    </>
  );

  /* ---------------------------------------------------------------- Search */

  const q = query.trim().toLowerCase();
  type Row = { key: string; name: string; sub: string; min: string | null; trip: TripId };
  const placeRows: Row[] = PLACES.filter((p) => p.type === 'place')
    .map((p) => ({ key: p.id, name: getTrip(p.trip).name, sub: getTrip(p.trip).sub, min: minLabel(minutesAway(p.when)), trip: p.trip, m: minutesAway(p.when) }))
    .sort((a, b) => a.m - b.m);
  const tripRow = (t: Trip): Row => ({ key: t.id, name: t.name, sub: t.sub, min: minutesOf(t), trip: t.id });
  const stopRow = (s: Stop): Row => ({ key: s.id, name: s.name, sub: `On the way to ${getTrip(s.trip).name}`, min: minLabel(minutesAway(s.when)), trip: s.trip });
  // with nothing typed, every destination is listed, nearest first
  let rows: Row[] = [...placeRows, ...TRIPS.filter((t) => !placeRows.some((r) => r.trip === t.id)).map(tripRow)];
  if (q) {
    const hit = (s: string) => s.toLowerCase().includes(q);
    rows = [...TRIPS.filter((t) => hit(t.name) || hit(t.sub)).map(tripRow), ...STOPS.filter((s) => s.type === 'dot' && hit(s.name) && !TRIPS.some((t) => t.to === s.id && hit(t.name))).map(stopRow)];
  } else if (shortcut === 'experience') rows = SEARCH.experience.map((id) => tripRow(getTrip(id)));
  else if (shortcut === 'wins')
    rows = STOPS.filter((s) => s.win)
      .reverse()
      .map(stopRow);

  const searchHere = <span className="rp-plan-from">{SEARCH.from}</span>;
  const searchBox = (
    <label>
      <span className="sr">{flipped ? 'Start' : 'Destination'}</span>
      <input type="text" data-first value={query} onChange={(e) => setQuery(e.target.value)} placeholder={flipped ? SEARCH.placeholderFrom : SEARCH.placeholder} autoComplete="off" enterKeyHint="search" />
    </label>
  );

  const search = (
    <>
      <Tribute onReserve={reserveHere} />
      <header className="rp-bar">
        <button type="button" className="rp-back" aria-label="Back" onClick={back}>
          <Icon name="back" size={24} w={2.2} />
        </button>
        <button type="button" className="rp-home" aria-label="Home" onClick={() => goTab('home', 'ram')}>
          <Solid name="home" size={20} />
        </button>
        <h2>{SEARCH.title}</h2>
      </header>
      <div className="rp-chips">
        <span className="rp-chip">
          <Icon name="clock" size={17} />
          {SEARCH.chips[0]}
        </span>
        <span className="rp-chip">
          <Icon name="person" size={17} />
          {SEARCH.chips[1]}
        </span>
      </div>
      <div className="rp-plan">
        <Ends
          onSwap={() => setFlipped((v) => !v)}
          a={flipped ? searchBox : searchHere}
          b={flipped ? searchHere : searchBox}
        />
        <button type="button" className="rp-round" aria-label="Open the map" onClick={() => goTab('home', 'journey')}>
          <Icon name="map" />
        </button>
      </div>
      <div className="rp-shortcuts">
        <button type="button" aria-pressed={shortcut === 'experience'} onClick={() => setShortcut((s) => (s === 'experience' ? null : 'experience'))}>
          <Icon name="briefcase" size={22} w={1.8} />
          {SEARCH.shortcuts.experience}
        </button>
        <button type="button" aria-pressed={shortcut === 'wins'} onClick={() => setShortcut((s) => (s === 'wins' ? null : 'wins'))}>
          <Icon name="star" size={22} w={1.8} />
          {SEARCH.shortcuts.wins}
        </button>
      </div>
      <div className="rp-scroll list">
        {rows.length === 0 && <p className="rp-empty">{SEARCH.empty}</p>}
        {rows.map((r) => (
          <button key={r.key} type="button" className="rp-place" onClick={() => app.driveTo(r.trip)} {...peeks(r.trip)}>
            <span className={`rp-place-when ${LOGO[r.trip] ? 'logo' : ''}`}>
              {LOGO[r.trip] ? <Mark id={r.trip} size={34} /> : <Icon name="clock" w={1.8} />}
              {r.min && <small>{r.min}</small>}
            </span>
            <span className="rp-place-text">
              <b>{r.name}</b>
              <small>{r.sub}</small>
            </span>
          </button>
        ))}
      </div>
    </>
  );

  /* ---------------------------------------------------------------- the ride flow */

  // a little before a quick ride ends, the phone says it is arriving. The ride's length is the corridor's on a laptop, the map's own on a phone.
  const rideKey = screen.s === 'details' && screen.mode !== 'full' && app.driveDone !== app.driveKey ? app.driveKey : null;
  const rideTrip = screen.s === 'details' ? screen.trip : null;
  useEffect(() => {
    if (!rideKey || !rideTrip || reducedMotion || !desk) return;
    const t = getTrip(rideTrip);
    const id = window.setTimeout(() => {
      setArriving(rideKey);
      setToast(RIDE.arriving.toast.replace('{name}', t.id === 'story' ? 'today' : t.name));
    }, Math.max(0, rideMs(t) - 2200));
    return () => window.clearTimeout(id);
  }, [rideKey, rideTrip, reducedMotion, desk]);

  /** A ride from "Ram, today" to one place takes the real road straight there; the full story is told along Ram's whole road. */
  const rideMap = (t: Trip, covered: number, top = 76, full = false) => {
    // the car drives in the phone too, on the same clock as the map beside it
    const key = screen.s === 'details' && !full ? app.driveKey : null;
    return (
      <div className="rp-map">
        <StreetMap
          ride={full ? null : t}
          from={t.from}
          to={t.to}
          pad={{ top, bottom: covered }}
          hot={app.hot}
          movable
          controls
          drive={key}
          skip={app.driveSkip}
          // on a laptop the corridor beside the phone keeps the time and says when the car has arrived
          pace={key && desk ? rideMs(t) : undefined}
          onDone={() => key && !desk && app.setDriveDone(key)}
          searching={screen.s === 'finding' && rideStep === 0}
          zoomOnCar={(screen.s === 'finding' && rideStep >= RIDE.confirmedAt) || (!!key && app.driveDone !== key)}
          reducedMotion={reducedMotion}
        />
      </div>
    );
  };

  /** Rides that are a quick ride and nothing else: the whole story, and a ride opened from the Journey map. */
  const quickRide = (id: TripId) => id === 'story' || (homeTab === 'journey' && stack[0]?.s === 'tab' && stack[0].tab === 'home');

  const choose = (t: Trip) => {
    // the whole story, and any ride picked on the Journey map, is one quick ride: Ram dropped the long telling (5 Dec 2026)
    const quickOnly = quickRide(t.id);
    const pick: Mode = quickOnly ? 'quick' : mode;
    return (
    <>
      {rideMap(t, 420)}
      <button type="button" className="rp-float back" aria-label="Back" onClick={back}>
        <Icon name="back" size={22} w={2.2} />
      </button>
      <button type="button" className="rp-float home" aria-label="Home" onClick={() => goTab('home', 'ram')}>
        <Solid name="home" size={20} />
      </button>
      <div className="rp-float route">
        <span>
          <i aria-hidden="true" />
          {t.from === 'you' ? 'Ram, today' : stop(t.from).name}
        </span>
        <b>{t.to === 'you' ? t.name : t.name}</b>
      </div>
      <section className={`rp-sheet choose ${low ? 'low' : ''}`} aria-labelledby="rp-choose-h">
        <Grab low={low} onLow={setLow} />
        <h2 id="rp-choose-h" className="rp-sheet-h">
          {RIDE.choose}
        </h2>
        <div role="radiogroup" aria-labelledby="rp-choose-h" className="rp-options">
          {((quickOnly ? ['quick'] : ['quick', 'full']) as Mode[]).map((m, i) => (
            <button key={m} type="button" role="radio" aria-checked={pick === m} data-first={pick === m ? '' : undefined} className={`rp-option ${pick === m ? 'on' : ''}`} onClick={() => setMode(m)}>
              <span className="rp-option-art">
                <Pict name={i ? 'doc' : 'car'} />
              </span>
              <span className="rp-option-text">
                <span className="rp-option-top">
                  <b>{RIDE[m].name}</b>
                  <b>{RIDE[m].time}</b>
                </span>
                <small>{RIDE[m].line}</small>
                <span>
                  <span className={`rp-tag ${i ? 'brown' : 'blue'}`}>{RIDE[m].badge}</span>
                </span>
              </span>
            </button>
          ))}
        </div>
        <p className="rp-free">
          <i aria-hidden="true" />
          {RIDE.free}
        </p>
        <button type="button" className="rp-btn pill primary" onClick={() => confirm(t.id, pick)}>
          Choose {RIDE[pick].name}
        </button>
        <Tribute className="rp-tribute in" />
      </section>
    </>
    );
  };

  const finding = (t: Trip, m: Mode) => {
    const confirmed = rideStep >= RIDE.confirmedAt;
    const here = rideStep === RIDE.steps.length - 1;
    return (
    <>
      {rideMap(t, confirmed ? 440 : 300)}
      <button type="button" className="rp-float back" aria-label="Cancel and go back" data-first onClick={back}>
        <Icon name="chevDown" size={22} w={2.2} />
      </button>
      <button type="button" className="rp-float home" aria-label="Home" onClick={() => goTab('home', 'ram')}>
        <Solid name="home" size={20} />
      </button>
      <button type="button" className="rp-float share" onClick={share}>
        <Icon name="pin" size={18} />
        Share
      </button>
      <section className={`rp-sheet finding ${low ? 'low' : ''}`} aria-labelledby="rp-finding-h">
        <Grab low={low} onLow={setLow} />
        <h2 id="rp-finding-h" className="rp-sheet-h big" key={rideStep} aria-live="polite">
          {RIDE.steps[rideStep].title}
        </h2>
        <p className="rp-finding-line">{(ready ? RIDE.ready.line : RIDE.steps[rideStep].line).replace('{name}', t.name)}</p>
        {confirmed ? (
          <>
            {/* confirmed: a blue row, then the driver, the way a ride app shows who is coming */}
            <div className={`rp-fare ${here ? 'here' : ''}`} key={here ? 'here' : 'fare'}>
              <span>
                {here ? <span className="rp-here-dot" aria-hidden="true" /> : <Icon name="check" size={16} w={3} />}
                {here ? RIDE.arrivedRow : RIDE.fare.label}
              </span>
              <b>{RIDE.fare.value}</b>
            </div>
            <div className={`rp-rider ${here ? 'here' : ''}`}>
              <div className="rp-rider-top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={PORTRAIT.src} alt="" width={56} height={56} decoding="async" />
                <span className="rp-rider-car" aria-hidden="true">
                  <Pict name="car" />
                </span>
                <span className="rp-rider-id">
                  <b>{RIDE.driver.name}</b>
                  <small>{t.pickup}</small>
                  <small>{RIDE.driver.role}</small>
                </span>
              </div>
              {/* the car moves only when this is pressed */}
              {ready && (
                <button type="button" className="rp-btn pill primary rp-start" onClick={app.startRide}>
                  {RIDE.start}
                  <Icon name="arrow" size={18} w={2.4} />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className={`rp-progress step-${rideStep}`} role="progressbar" aria-label={RIDE.requested}>
            <span />
          </div>
        )}
        {/* once the driver card is up it carries the same line, and the map needs the room */}
        {!confirmed && (
          <div className="rp-pickup">
            <small>{RIDE[m].name} details</small>
            <b>Meet Ram at the pickup point: {t.pickup}</b>
            <span>
              <span className="rp-tag green">{RIDE.freeRide}</span>
            </span>
          </div>
        )}
        <button type="button" className="rp-skip" onClick={app.skipRide}>
          {RIDE.skip}
          <Icon name="arrow" size={16} w={2.4} />
        </button>
        <Tribute className="rp-tribute in" />
      </section>
    </>
    );
  };

  const details = (t: Trip, m: Mode) => {
    const min = minutesOf(t);
    const full = m === 'full';
    // while the car is on the road the sheet stays low, so the map and the car are what the phone shows
    const driving = !full && !!app.driveKey && app.driveDone !== app.driveKey;
    const tale = full ? ownStops(t) : [];
    const taleAt = app.story.trip === t.id ? Math.min(app.story.i, tale.length) : 0;
    const taleGo = (n: number) => app.setStory({ trip: t.id, i: Math.max(0, Math.min(tale.length, n)) });
    const receipt = [...(t.receipt ?? []), ...(min && t.id !== 'idle-minutes' ? [{ label: t.id === 'story' ? 'The whole road' : 'Distance from today', value: min }] : [])];
    return (
      <>
        {rideMap(t, driving ? 196 : 592, 0, full)}
        <button type="button" className="rp-float back" aria-label="Back" onClick={back}>
          <Icon name="back" size={22} w={2.2} />
        </button>
        <button type="button" className="rp-float home" aria-label="Home" onClick={() => goTab('home', 'ram')}>
          <Solid name="home" size={20} />
        </button>
        <section className={`rp-sheet details ${driving ? 'driving' : ''} ${driving && low ? 'low' : ''}`} aria-labelledby="rp-details-h">
          {driving && (
            <div className="rp-onway" aria-live="polite">
              <Grab low={low} onLow={setLow} />
              <p className="rp-onway-k">
                <i aria-hidden="true" />
                {arriving === app.driveKey ? RIDE.arriving.kicker : RIDE.onWay.kicker}
              </p>
              <b>{(arriving === app.driveKey ? RIDE.arriving.title : RIDE.onWay.title).replace('{name}', t.id === 'story' ? 'today' : t.name)}</b>
              <small>{RIDE.onWay.line}</small>
              <button type="button" className="rp-skip" onClick={app.skipDrive}>
                {RIDE.skip}
                <Icon name="arrow" size={16} w={2.4} />
              </button>
            </div>
          )}
          <div className="rp-details-top">
            <h2 id="rp-details-h" className="rp-details-h" tabIndex={-1} data-first>
              {RIDE.details}
            </h2>
            {!quickRide(t.id) && (
              <button type="button" className="rp-mode" onClick={() => setStack((st) => [...st.slice(0, -1), { s: 'details', trip: t.id, mode: full ? 'quick' : 'full' }])} aria-label={`Switch to the ${full ? RIDE.quick.name : RIDE.full.name}, ${full ? RIDE.quick.time : RIDE.full.time}`}>
                {full ? RIDE.quick.name : RIDE.full.name}
              </button>
            )}
          </div>
          <div className="rp-details-body">
            {desk && tale.length > 0 && (
              <div className="rp-stepper" aria-live="polite">
                <span>
                  <small>{taleAt === 0 ? `${tale.length} ${tale.length === 1 ? 'stop' : 'stops'}, in order` : `Stop ${taleAt} of ${tale.length}`}</small>
                  <b>{taleAt === 0 ? 'The car waits at each one' : tale[taleAt - 1].type === 'you' ? 'Ram, today' : tale[taleAt - 1].name}</b>
                </span>
                {taleAt > 0 && (
                  <button type="button" onClick={() => taleGo(taleAt - 1)} aria-label="Previous stop">
                    <Icon name="back" size={18} w={2.4} />
                  </button>
                )}
                {taleAt < tale.length ? (
                  <button type="button" className="go" onClick={() => taleGo(taleAt + 1)}>
                    {taleAt === 0 ? 'Start' : 'Next stop'}
                  </button>
                ) : (
                  <button type="button" className="go" onClick={() => openSheet('reserve')}>
                    {RIDE.reserve}
                  </button>
                )}
              </div>
            )}
            {t.id === 'story' ? (
              <div className="rp-story">
                <p className="rp-about">{t.blurb}</p>
                <StopList from={t.from} to={t.to} full={full} onOpen={ride} onHot={app.setHot} />
              </div>
            ) : (
              <>
                <div className="rp-leg">
                  {t.leg ? (
                    <Ends
                      a={
                        <span>
                          {t.leg[0].title}
                          <small>{t.leg[0].when}</small>
                        </span>
                      }
                      b={
                        <span>
                          {t.leg[1].title}
                          <small>{t.leg[1].when}</small>
                        </span>
                      }
                    />
                  ) : (
                    <p className="rp-about">{t.blurb}</p>
                  )}
                </div>
                {t.result && (
                  <div className="rp-result">
                    <span className="rp-result-ico">
                      <Icon name="trend" size={24} />
                    </span>
                    <span className="rp-result-text">
                      <b>{RIDE.result}</b>
                      <small>{t.result.sub}</small>
                    </span>
                    <span className="rp-result-value">{t.result.value}</span>
                  </div>
                )}
                {t.proof && (
                  <div className="rp-proof">
                    <Icon name="person" size={24} w={1.8} />
                    <span>
                      <b>{t.proof.title}</b>
                      {t.proof.badge && (
                        <span>
                          <span className="rp-tag green">{t.proof.badge}</span>
                        </span>
                      )}
                      {t.proof.note && <small>{t.proof.note}</small>}
                    </span>
                  </div>
                )}
                {t.surge && (
                  <div className="rp-surge">
                    <span className="rp-surge-x">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M13.5 2 4 13.5h6L9 22l10-12h-6.2z" />
                      </svg>
                      {t.surge.x}
                    </span>
                    <span>
                      <b>{RIDE.surge}</b>
                      <small>{t.surge.line}</small>
                    </span>
                  </div>
                )}
                {full && (
                  <div className="rp-full">
                    {t.leg && <p className="rp-about">{t.blurb}</p>}
                    {t.problem && (
                      <section>
                        <h3>The problem</h3>
                        <p>{t.problem}</p>
                      </section>
                    )}
                    {t.did && (
                      <section>
                        <h3>What Ram did</h3>
                        <ul className="rp-ticks">
                          {t.did.map((x) => (
                            <li key={x}>
                              <i aria-hidden="true">
                                <Icon name="check" size={12} w={3.2} />
                              </i>
                              {x}
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                    {receipt.length > 0 && (
                      <section>
                        <h3>Receipt</h3>
                        <dl className="rp-receipt">
                          {receipt.map((r) => (
                            <div key={r.label}>
                              <dt>{r.label}</dt>
                              <i aria-hidden="true" />
                              <dd>{r.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </section>
                    )}
                  </div>
                )}
              </>
            )}
            <Photos photos={tripPhotos(t.id)} />
            {hasCase(t.id) && (
              <div className="rp-sharerow">
                <Icon name="out" size={24} w={1.8} />
                <span>The case study, on its own page</span>
                <Link href={caseHref(t.id)}>Open</Link>
              </div>
            )}
            <div className="rp-sharerow">
              <Icon name="pin" size={24} w={1.8} />
              <span>{RIDE.share}</span>
              <button type="button" onClick={share}>
                Share
              </button>
            </div>
          </div>
          <div className="rp-details-foot">
            <button type="button" className="rp-btn" onClick={() => {
              setJourney({ from: t.from, to: t.to });
              goTab('home', 'journey');
            }}>
              {RIDE.back}
            </button>
            <button type="button" className="rp-btn primary" onClick={() => openSheet('reserve')}>
              {RIDE.reserve}
            </button>
            <Tribute className="rp-tribute in" onReserve={reserveHere} />
          </div>
        </section>
      </>
    );
  };

  /* ---------------------------------------------------------------- Services, Activity, Inbox, Account */

  const services = (
    <>
      <Tribute onReserve={reserveHere} />
      <h2 className="rp-title" tabIndex={-1} data-first>
        {SERVICES.title}
      </h2>
      <div className="rp-scroll">
        <h2 className="rp-h2 sm first">{SERVICES.book}</h2>
        <div className="rp-services">
          {SERVICES.main.map((s) => (
            <button key={s.name} type="button" onClick={() => app.driveTo(s.trip)}>
              <Pict name={s.icon} />
              <span>
                <b>{s.name}</b>
                <small>{s.line}</small>
              </span>
            </button>
          ))}
        </div>
        <h2 className="rp-h2 sm">{SERVICES.also}</h2>
        <div className="rp-more-services">
          {SERVICES.more.map((s) => (
            <button key={s.name} type="button" onClick={() => app.driveTo(s.trip)}>
              <span className="art">
                <Pict name={s.icon} />
              </span>
              <span>{s.name}</span>
            </button>
          ))}
        </div>
      </div>
      {tabBar('services')}
    </>
  );

  const up = getTrip(ACTIVITY.upcomingTrip);

  const activity = (
    <>
      <Tribute onReserve={reserveHere} />
      <h2 className="rp-title" tabIndex={-1} data-first>
        {ACTIVITY.title}
      </h2>
      <div className="rp-scroll activity">
        <h2 className="rp-h2 sm first">{ACTIVITY.upcoming}</h2>
        <button type="button" className="rp-upcoming" onClick={() => app.driveTo(up.id)}>
          <span className="art">
            <Icon name="bulb" size={26} w={1.8} />
          </span>
          <span>
            <b>{up.name}</b>
            <small>{up.sub}</small>
          </span>
        </button>
        <h2 className="rp-h2 sm">Where I have worked</h2>
        <ol className="rp-jobs">
          {EXPERIENCE.map((j) => (
            <li key={j.company} className="rp-job">
              <span className="rp-job-rail" aria-hidden="true">
                <i />
              </span>
              {/* the whole card goes there; the button inside it is the same action for keyboards and screen readers */}
              <div className={`rp-job-card ${j.trip ? 'tap' : ''}`} onClick={(e) => j.trip && !(e.target as HTMLElement).closest('button') && app.driveTo(j.trip)}>
                <div className="rp-past-top">
                  {j.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="rp-job-logo" src={j.logo} alt={`${j.company} logo`} width={52} height={52} loading="lazy" decoding="async" />
                  ) : (
                    <span className="art">
                      <Pict name={j.icon} />
                    </span>
                  )}
                  <span>
                    <b>{j.company}</b>
                    <small>{j.what}</small>
                  </span>
                </div>
                <ul className="rp-roles">
                  {j.roles.map((r) => (
                    <li key={r.title}>
                      <span>{r.title}</span>
                      <small>{r.when}</small>
                    </li>
                  ))}
                </ul>
                {j.result && <span className="rp-tag green">{j.result}</span>}
                {j.trip && (
                  <button type="button" className="rp-again" onClick={() => app.driveTo(j.trip!)} aria-label={`Ride to ${j.company}`} {...peeks(j.trip)}>
                    <Icon name="again" size={16} />
                    Ride there
                  </button>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      {tabBar('activity')}
    </>
  );

  /* ---------------------------------------------------------------- The 20 idle minutes: a page of its own */

  const ideaPhoto = tripPhotos('idle-minutes')[0];
  /** The film has reached its last chapter and stopped. */
  const filmEnded = !app.ideaPlay && app.ideaStep === IDEA.scenes.length - 1;
  const idea = (
    <>
      <Tribute onReserve={reserveHere} />
      <header className="rp-bar">
        <button type="button" className="rp-back" aria-label="Back" data-first onClick={back}>
          <Icon name="back" size={24} w={2.2} />
        </button>
        <button type="button" className="rp-home" aria-label="Home" onClick={() => goTab('home', 'ram')}>
          <Solid name="home" size={20} />
        </button>
        <h2>{IDEA.title}</h2>
      </header>
      <div className="rp-scroll rp-prog">
        <p className="rp-kicker">{IDEA.kicker}</p>
        <h2>{IDEA.line}</h2>
        <p className="rp-prog-p">{IDEA.pitch}</p>

        {/* at phone size there is no screen beside the app, so the film plays here, with the browser's own controls */}
        {!desk && (
          <figure className="rp-filmbox">
            <video src={FILM_SRC} poster={FILM_POSTER} controls playsInline preload="none">
              <track kind="captions" src={FILM_CAPTIONS} srcLang="en" label="English" default />
            </video>
            <figcaption>{IDEA.film.note}</figcaption>
          </figure>
        )}
        {/* the film plays beside the phone; the phone is its remote */}
        {desk && (
          <div className="rp-film">
            <button
              type="button"
              className="rp-film-play"
              aria-label={app.ideaPlay ? IDEA.film.pause : filmEnded ? IDEA.film.replay : IDEA.film.play}
              onClick={() => (app.ideaPlay ? app.setIdeaPlay(false) : filmEnded ? app.replayIdea() : app.setIdeaPlay(true))}
            >
              <Icon name={app.ideaPlay ? 'pause' : filmEnded ? 'again' : 'play'} size={22} w={2.4} />
            </button>
            <span>
              <small>{app.ideaPlay ? IDEA.film.playing : filmEnded ? IDEA.film.ended : IDEA.film.paused}</small>
              <b>
                {app.ideaStep + 1} of {IDEA.scenes.length} · {IDEA.scenes[app.ideaStep].tab}
              </b>
            </span>
            <button type="button" className="rp-film-again" onClick={app.replayIdea}>
              {IDEA.film.restart}
            </button>
          </div>
        )}
        <ol className="rp-chaps">
          {IDEA.scenes.map((sc, i) => (
            <li key={sc.id} className={`c-${sc.id} ${i === app.ideaStep ? 'on' : ''}`}>
              <button type="button" className="rp-chap" aria-current={i === app.ideaStep ? 'step' : undefined} onClick={() => app.goIdea(i)}>
                <i aria-hidden="true">{i + 1}</i>
                <span>
                  <small>{sc.tab}</small>
                  <b>{sc.title}</b>
                </span>
              </button>
              <div className="rp-chap-g">
                <IdeaGraphic id={sc.id} survey={app.survey} onSurvey={app.setSurvey} />
              </div>
              <p className="rp-chap-p">{sc.text}</p>
              {sc.note && <p className="rp-chap-n">{sc.note}</p>}
            </li>
          ))}
        </ol>

        <div className="rp-sharerow">
          <Icon name="out" size={24} w={1.8} />
          <span>The proposal, as one page</span>
          <Link href={PROPOSAL_HREF}>Open</Link>
        </div>

        {TEARDOWN.parts
          .filter((p) => IDEA_MORE.includes(p.heading))
          .map((p) => (
            <section key={p.heading} className="rp-prog-part">
              <h3>{p.heading}</h3>
              <p>{p.text}</p>
            </section>
          ))}

        {ideaPhoto && (
          <figure className="rp-prog-fig">
            <span>
              <Thumb photo={ideaPhoto} className="rp-photo" />
            </span>
            <figcaption>{IDEA.evidence.caption}</figcaption>
          </figure>
        )}
        <button type="button" className="rp-btn primary" onClick={reserveHere}>
          {RIDE.reserve}
        </button>
      </div>
    </>
  );

  const inbox = (
    <>
      <Tribute onReserve={reserveHere} />
      <header className="rp-bar">
        <button type="button" className="rp-back" aria-label="Back" data-first onClick={back}>
          <Icon name="back" size={24} w={2.2} />
        </button>
        <button type="button" className="rp-home" aria-label="Home" onClick={() => goTab('home', 'ram')}>
          <Solid name="home" size={20} />
        </button>
        <h2>{EXPLAIN.inbox.title}</h2>
      </header>
      <div className="rp-scroll list inbox">
        {RECOMMENDATIONS.map((m) => {
          const body = (
            <>
              <span className={`rp-avatar ${m.face ? 'face' : ''}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {m.face ? <img src={m.face} alt="" width={112} height={112} decoding="async" /> : <Solid name="user" />}
              </span>
              <span className="rp-msg-text">
                <span>
                  <b>{m.from}</b>
                  <small>{m.when}</small>
                </span>
                {m.who && <span className="rp-msg-who">{m.who}</span>}
                <span className="rp-msg-body">{m.text}</span>
              </span>
            </>
          );
          // a review is read, not pressed
          return (
            <article key={m.from} className="rp-msg rec" aria-label={`LinkedIn review from ${m.from}`}>
              {body}
            </article>
          );
        })}
        <p className="rp-msg-src">{INBOX_SOURCE}</p>
      </div>
      <Tribute className="rp-tribute at-foot" />
    </>
  );

  const explored = CHAPTERS.filter((id) => seen.includes(id)).length;
  const NUM = ['None', 'One', 'Two', 'Three', 'Four', 'Five'];
  const ring = 2 * Math.PI * 23;

  const account = (
    <>
      <Tribute onReserve={reserveHere} />
      <div className="rp-scroll account">
        <div className="rp-me">
          <span>
            <h2 tabIndex={-1} data-first>
              {ACCOUNT.name}
            </h2>
            <span className="rp-status">
              <i aria-hidden="true" />
              {ACCOUNT.status}
            </span>
          </span>
          <span className="rp-me-photo">
            <Thumb photo={PORTRAIT} className="rp-me-img" />
          </span>
        </div>
        <p className="rp-about-lede">{ABOUT.lede}</p>
        <div className="rp-facets" role="tablist" aria-label="The sides of Ram">
          {ABOUT.facets.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={x.id === app.facet} className={x.id === app.facet ? 'on' : ''} onClick={() => app.setFacet(x.id)}>
              {x.label}
            </button>
          ))}
        </div>
        {(() => {
          const f = ABOUT.facets.find((x) => x.id === app.facet) ?? ABOUT.facets[0];
          return (
            <div className="rp-facet" role="tabpanel" key={f.id}>
              <b>{f.title}</b>
              <p>{f.text}</p>
              <button type="button" className="rp-again" onClick={() => app.driveTo(f.trip)}>
                <Icon name="again" size={16} />
                Ride to {getTrip(f.trip).name}
              </button>
            </div>
          );
        })()}
        <div className="rp-links">
          <a href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(RESERVE.subject)}`}>
            <Icon name="mail" size={22} w={1.8} />
            <span>Email</span>
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
            <Icon name="link" size={22} w={1.8} />
            <span>LinkedIn</span>
          </a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">
            <Icon name="code" size={22} w={1.8} />
            <span>GitHub</span>
          </a>
          <button type="button" onClick={() => openInbox()}>
            <Icon name="bell" size={22} w={1.8} />
            <span>Reviews</span>
            {!inboxRead && <i className="rp-dot" aria-hidden="true" />}
          </button>
        </div>
        <button type="button" className="rp-acard" onClick={() => goTab('activity')}>
          <span>
            <b>{ACCOUNT.chapters.title}</b>
            <small>{explored === CHAPTERS.length ? 'All five opened. Reserve Ram next' : `${NUM[explored]} of five opened. ${NUM[CHAPTERS.length - explored]} to go`}</small>
          </span>
          <svg aria-hidden="true" width="60" height="60" viewBox="0 0 60 60">
            <circle className="rp-ring-bg" cx="30" cy="30" r="23" fill="none" strokeWidth="6" />
            {explored > 0 && <circle className="rp-ring" cx="30" cy="30" r="23" fill="none" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(ring * explored) / CHAPTERS.length} ${ring}`} transform="rotate(-90 30 30)" />}
            <text className="rp-ring-t" x="30" y="35" textAnchor="middle">
              {explored}/{CHAPTERS.length}
            </text>
          </svg>
        </button>
        <button type="button" className="rp-acard" onClick={() => app.driveTo(ACCOUNT.dance.trip)}>
          <span>
            <b>{ACCOUNT.dance.title}</b>
            <small>{ACCOUNT.dance.line}</small>
          </span>
          <Pict name="music" />
        </button>
        {LOST_READY && (
          <button type="button" className="rp-acard" onClick={() => openSheet('lost')}>
            <span>
              <b>{ACCOUNT.lost.title}</b>
              <small>{ACCOUNT.lost.line}</small>
            </span>
            <Pict name="doc" />
          </button>
        )}
        <button type="button" className="rp-arow" role="switch" aria-checked={dark} onClick={() => onDark(!dark)} aria-label={`${ACCOUNT.appearance}: dark theme`}>
          <Icon name={dark ? 'moon' : 'sun'} size={22} w={1.8} />
          <span>{ACCOUNT.appearance}</span>
          <small>{dark ? 'Dark' : 'Light'}</small>
        </button>
        <button type="button" className="rp-arow" onClick={() => window.dispatchEvent(new Event('mini-ram:open'))}>
          <Icon name="chat" size={22} w={1.8} />
          <span>{ACCOUNT.miniRam.title}</span>
          <small>AI</small>
        </button>
        <button
          type="button"
          className="rp-arow"
          onClick={() => {
            setGuideAt(0);
            setGuideSeen(false);
            goTab('home', 'ram');
          }}
        >
          <Icon name="map" size={22} w={1.8} />
          <span>{GUIDE.again.title}</span>
          <small>Guide</small>
        </button>
        <button type="button" className="rp-arow" onClick={share}>
          <Icon name="share" size={22} w={1.8} />
          <span>{ACCOUNT.share.title}</span>
        </button>
        <Link className="rp-arow" href="/" prefetch={false}>
          <Icon name="out" size={22} w={1.8} />
          <span>{ACCOUNT.mainSite.title}</span>
          <small>rambhardwaj.in</small>
        </Link>
        {/* phones: the app fills the screen with no strip above it and no footer below (Ram, 7 Dec 2026), so the tribute line is kept here, where an app keeps its legal note */}
        <p className="rp-legal">{TRIBUTE_LONG}</p>
      </div>
      {tabBar('account')}
    </>
  );

  /* ---------------------------------------------------------------- sheets over a screen */

  const routeSheet = () => {
    const t = app.routeTrip ? getTrip(app.routeTrip) : null;
    if (!t) return null;
    const { pickup, stops } = routeOf(t);
    const firstLine = (x: string) => (x.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? x).trim();
    const date = (x: Stop) => (x.monthAssumed ? x.when.slice(0, 4) : monthLabel(x.when, true));
    const row = (x: Stop, mark: string, kicker: string) => ({ id: x.id as string, mark, kicker, title: stopStory(x.id).title || x.name, when: date(x), line: firstLine(stopStory(x.id).body || x.note || STOP_LINE[x.id]) });
    const rows = [...(pickup ? [row(pickup, 'pickup', RIDE.route.pickup)] : []), ...stops.map((x, i) => row(x, 'dot', `Stop ${i + 1}`)), { id: 'drop', mark: 'place', kicker: RIDE.route.drop, title: t.name, when: t.leg?.[1].when ?? '', line: t.sub }];
    return (
      <>
        <div className="rp-route-top">
          <button type="button" className="rp-back" aria-label={RIDE.route.back} data-first onClick={shut}>
            <Icon name="back" size={24} w={2.2} />
          </button>
          <h2 id="rp-sheet-h" className="rp-sheet-h">
            {RIDE.route.title.replace('{name}', t.name)}
          </h2>
        </div>
        <p className="rp-route-count">{stops.length === 0 ? RIDE.route.direct : stops.length === 1 ? RIDE.route.one : RIDE.route.many.replace('{n}', String(stops.length))}</p>
        <ol className="rp-route">
          {rows.map((r) => {
            const open = routeOpen === r.id;
            return (
              <li key={r.id} className={`m-${r.mark}`}>
                <button type="button" className="rp-route-row" aria-expanded={r.line ? open : undefined} disabled={!r.line} onClick={() => setRouteOpen(open ? '' : r.id)}>
                  <span className={`rp-stop-mark ${r.mark === 'place' ? 'place' : r.mark === 'pickup' ? 'pickup' : ''}`} aria-hidden="true" />
                  <span className="rp-stop-text">
                    <small className="rp-route-k">{r.kicker}</small>
                    <b>{r.title}</b>
                    {r.when && <small>{r.when}</small>}
                    {open && r.line && <span className="rp-route-line">{r.line}</span>}
                  </span>
                  {r.line && <Icon name={open ? 'minus' : 'plus'} size={18} w={2.2} />}
                </button>
              </li>
            );
          })}
        </ol>
        <button type="button" className="rp-btn pill primary rp-route-go" onClick={() => openFromRoute(t.id)}>
          {RIDE.route.open.replace('{name}', t.name)}
          <Icon name="arrow" size={18} w={2.4} />
        </button>
        {/* for a visitor in a hurry: the same content, with no ride in between */}
        <button type="button" className="rp-skip" onClick={() => {
          closeSheet();
          app.setProject(t.id);
        }}>
          {RIDE.route.details}
          <Icon name="arrow" size={16} w={2.4} />
        </button>
      </>
    );
  };

  const sheets: Record<Exclude<Sheet, null>, ReactNode> = {
    route: routeSheet(),
    switch: (
      <>
        <h2 id="rp-sheet-h" className="rp-sheet-h">
          Riding with
        </h2>
        <div role="radiogroup" aria-labelledby="rp-sheet-h" className="rp-options tight">
          {PERSONAS.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={p.id === persona} data-first={p.id === persona ? '' : undefined} className={`rp-option who ${p.id === persona ? 'on' : ''}`} onClick={() => onPersona(p.id)}>
              <span className="rp-option-art round">
                <Pict name={p.icon} />
              </span>
              <span className="rp-option-text">
                <b>{p.label}</b>
                <small>{p.proof}</small>
              </span>
              {p.id === persona && <Icon name="check" w={2.6} />}
            </button>
          ))}
        </div>
        <button type="button" className="rp-btn pill primary push" onClick={closeSheet}>
          Done
        </button>
      </>
    ),
    reserve: (
      <>
        <h2 id="rp-sheet-h" className="rp-sheet-h">
          {RESERVE.title}
        </h2>
        <p className="rp-sheet-p">{RESERVE.line}</p>
        <div className="rp-address">
          <span>{PROFILE.email}</span>
          <button type="button" onClick={copyEmail} aria-label={`Copy the email address ${PROFILE.email}`}>
            <Icon name={copied ? 'check' : 'copy'} size={16} />
            <span aria-live="polite">{copied ? RESERVE.copied : RESERVE.copy}</span>
          </button>
        </div>
        <a className="rp-btn primary" data-first href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(RESERVE.subject)}`}>
          <Icon name="mail" w={1.8} />
          {RESERVE.email}
        </a>
        <p className="rp-quick-h">{RESERVE.quickTitle}</p>
        <div className="rp-quick">
          {RESERVE.quick.map((q) => (
            <a key={q} href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(q)}`}>
              {q}
            </a>
          ))}
        </div>
        {/* his real booking page: on a laptop the same calendar is open beside the phone */}
        <a className="rp-btn" href={RESERVE.meet.url} target="_blank" rel="noreferrer">
          <Icon name="calendar" w={1.8} />
          {RESERVE.meet.button}
        </a>
        <a className="rp-btn" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
          <Icon name="link" w={1.8} />
          {RESERVE.linkedin}
        </a>
        {/* appears by itself once PROFILE.resume (lib/data.ts) names a PDF in public/ */}
        {PROFILE.resume && (
          <a className="rp-btn" href={PROFILE.resume} download>
            <Icon name="out" w={1.8} />
            {RESERVE.resume}
          </a>
        )}
        <button type="button" className="rp-btn ghost" onClick={closeSheet}>
          Not now
        </button>
      </>
    ),
    lost: (
      <>
        <h2 id="rp-sheet-h" className="rp-sheet-h">
          {ACCOUNT.lost.title}
        </h2>
        {LOST_PARTS.map((x) => (
          <div key={x.heading} className="rp-lost">
            <h3>{x.heading}</h3>
            <p>{x.text}</p>
          </div>
        ))}
        <button type="button" className="rp-btn pill primary push" data-first onClick={closeSheet}>
          Close
        </button>
      </>
    ),
  };

  const body =
    screen.s === 'tab'
      ? { home, services, activity, account }[screen.tab]
      : screen.s === 'search'
        ? search
        : screen.s === 'inbox'
          ? inbox
          : screen.s === 'idea'
            ? idea
          : screen.s === 'choose'
            ? choose(getTrip(screen.trip))
            : screen.s === 'finding'
              ? finding(getTrip(screen.trip), screen.mode)
              : details(getTrip(screen.trip), screen.mode);

  return (
    <div className="rp" ref={root} onKeyDown={onKeyDown} data-guide={guiding ? guide.at : undefined} data-coach={coach ? coachAt : live && !seenGuide && sheet === 'route' ? 'route' : undefined}>
      <div className={`rp-screen s-${screen.s}`} key={key} inert={sheet ? true : undefined}>
        {body}
      </div>
      {sheet && (
        <>
          <div className="rp-scrim" onClick={shut} aria-hidden="true" />
          <section className={`rp-sheet modal ${sheet}`} role="dialog" aria-labelledby="rp-sheet-h">
            <Grab low={false} onLow={(v) => v && shut()} />
            {sheets[sheet]}
            <Tribute className="rp-tribute in" onReserve={sheet === 'reserve' ? undefined : reserveHere} />
          </section>
        </>
      )}
      {guiding && (
        <section className={`rp-guide at-${guide.at}`} role="dialog" aria-label={GUIDE.title}>
          <p className="rp-guide-n">
            <span className="sr">
              Step {guideAt + 1} of {GUIDE.steps.length}. {GUIDE.title}.
            </span>
            {GUIDE.steps.map((x, i) => (
              <i key={x.at} className={i === guideAt ? 'on' : i < guideAt ? 'seen' : ''} aria-hidden="true" />
            ))}
          </p>
          <b>{guide.title}</b>
          <p>{guide.text}</p>
          <div className="rp-guide-acts">
            <button type="button" onClick={() => setGuideSeen(true)}>
              {GUIDE.skip}
            </button>
            {guideAt < GUIDE.steps.length - 1 ? (
              <button type="button" className="go" onClick={() => guideTo(guideAt + 1)}>
                {GUIDE.next}
                <Icon name="arrow" size={16} w={2.4} />
              </button>
            ) : (
              <button type="button" className="go" onClick={() => setGuideSeen(true)}>
                {GUIDE.done}
              </button>
            )}
          </div>
        </section>
      )}
      {coach && screen.s !== 'tab' && (
        <section className={`rp-guide coach at-${coachAt}`} role="status" aria-label={GUIDE.title}>
          <p className="rp-guide-n">{GUIDE.kicker}</p>
          <b>{coach.title}</b>
          <p>{coach.text.replace('{name}', 'trip' in screen ? getTrip(screen.trip).name : '')}</p>
          <button type="button" className="rp-guide-end" onClick={() => setGuideSeen(true)}>
            {GUIDE.end}
          </button>
        </section>
      )}
      <p className="rp-toast" role="status">
        {toast}
      </p>
      <p className="sr" aria-live="polite">
        {screen.s === 'finding' ? `${RIDE.requested}. ${RIDE.finding} at ${getTrip(screen.trip).name}` : screen.s === 'details' ? `${RIDE.details}: ${getTrip(screen.trip).name}` : ''}
      </p>
    </div>
  );
});

export default PhoneApp;
