'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { PROFILE } from '@/lib/data';
import { HERO_FACTS, BILLBOARD, GUIDE, RESERVE, THEME_KEY, TRIBUTE_LONG, type PersonaId } from '@/lib/uber';
import { PROPOSAL_HREF, WORK_HREF, caseHref } from '@/lib/uber-cases';
import PhoneApp, { type PhoneHandle } from './PhoneApp';
import ProjectDialog from './ProjectDialog';
import { useGuideSeen } from './guide';
import StagePanel, { HomeMap, homeMapOn } from './StagePanel';
import HoverTip from './HoverTip';
import ClickTip from './ClickTip';
import { Icon } from './icons';
import { useRide } from './useRide';
import { useRideUrl } from './useRideUrl';

/** The stage is drawn on a 1440 × 900 canvas, like the artboards, and scaled to fit the window. */
const CANVAS = { w: 1440, h: 900 };
/** Laptop layout from this size up; below it the page is an intro followed by the app, full screen. */
const DESK = '(min-width: 1024px) and (min-height: 560px)';

/** A media query as state. On the server, and until hydration, it reads as `onServer`. */
function useMedia(query: string, onServer: boolean) {
  return useSyncExternalStore(
    (notify) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', notify);
      return () => m.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => onServer,
  );
}

/** The theme: the visitor's own choice once they have made one, and until then what their system asks for. */
const THEME_EVENT = 'uber-theme-change';
function useDark(): [boolean, (dark: boolean) => void] {
  const dark = useSyncExternalStore(
    (notify) => {
      const system = window.matchMedia('(prefers-color-scheme: dark)');
      window.addEventListener(THEME_EVENT, notify);
      window.addEventListener('storage', notify);
      system.addEventListener('change', notify);
      return () => {
        window.removeEventListener(THEME_EVENT, notify);
        window.removeEventListener('storage', notify);
        system.removeEventListener('change', notify);
      };
    },
    () => {
      try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'dark' || saved === 'light') return saved === 'dark';
      } catch {}
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    },
    () => false,
  );
  const set = (v: boolean) => {
    try {
      localStorage.setItem(THEME_KEY, v ? 'dark' : 'light');
    } catch {}
    window.dispatchEvent(new Event(THEME_EVENT));
  };
  return [dark, set];
}

export default function UberPage({ fonts, children }: { fonts: string; children?: ReactNode }) {
  const [dark, chooseDark] = useDark();
  const [persona, setPersona] = useState<PersonaId>('pm');
  /** Where the visitor is in the app: the phone and the panel beside it both read this. */
  const ride = useRide();
  useRideUrl(ride);
  const desk = useMedia(DESK, true);
  const reduced = useMedia('(prefers-reduced-motion: reduce)', false);
  /**
   * The app is live from the first frame. The page used to open on a first screen and scroll to this one; Ram dropped
   * that screen on 5 Dec 2026. Its words now play once as the launch animation, at every width, and the app follows.
   */
  const arrived = true;

  const stage = useRef<HTMLDivElement>(null);
  const app = useRef<HTMLDivElement>(null);
  const phone = useRef<PhoneHandle>(null);

  // the stage is drawn at 1440 × 900 and scaled to the window; the phone always stands in its place beside the panel
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (!desk) {
      el.style.removeProperty('--p');
      return;
    }
    const update = () => {
      el.style.setProperty('--p', '1');
      el.style.setProperty('--cs', Math.min(1.3, window.innerWidth / CANVAS.w, window.innerHeight / CANVAS.h).toFixed(4));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [desk]);

  // at phone size there is no map beside the app to drive on: the trip opens, then the place's details
  const guideOver = useGuideSeen();
  const { arrive, landed } = ride;
  const onDetails = ride.screen.s === 'details';
  /** The tutorial's opening step is up: Home, as it opens, with nothing over it. */
  /** On Home the map of Ram's places lies behind the whole page. */
  const bgMap = desk && homeMapOn(ride);
  const firstLook = desk && !guideOver && ride.screen.s === 'tab' && ride.screen.tab === 'home' && ride.homeTab === 'ram' && (!ride.sheet || ride.sheet === 'route');
  useEffect(() => {
    // the request plays first (finding, connecting, confirmed); the details follow once the trip has opened
    if (desk || !arrive || !onDetails) return;
    // the car drives in the phone first; what Ram did there opens once it has arrived
    if (ride.driveKey && ride.driveDone !== ride.driveKey) return;
    const t = window.setTimeout(() => landed(arrive), reduced ? 0 : 500);
    return () => window.clearTimeout(t);
  }, [desk, arrive, landed, reduced, onDetails, ride.driveKey, ride.driveDone]);

  /** Bring the phone into view, then run something in it. On a laptop it is always in view. */
  const toPhone = useCallback(
    (then: () => void) => {
      if (!desk) app.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
      then();
    },
    [desk, reduced],
  );

  const askMiniRam = () => window.dispatchEvent(new Event('mini-ram:open'));

  const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(RESERVE.subject)}`;
  const tick = <Icon name="check" size={28} w={2.5} />;

  return (
    <div className={`ub ${fonts} ${dark ? 'vox-dark' : ''}`} data-theme={dark ? 'dark' : 'light'} suppressHydrationWarning>
      <a className="ub-skip" href="#main">
        Skip to the content
      </a>
      {/* the page opens like an app, at every width: the wordmark on black, then the headline, then the app itself. Nothing to scroll or tap */}
      <div className="ub-splash" aria-hidden="true">
        <b className="ub-splash-mark">{BILLBOARD.wordmark}</b>
        <div className="ub-splash-copy">
          <p>
            <Icon name="check" size={18} w={2.6} />
            {BILLBOARD.statuses[0]}
          </p>
          <strong>
            {BILLBOARD.headline.before} <span>{BILLBOARD.headline.badge}</span> {BILLBOARD.headline.after}
          </strong>
        </div>
      </div>
      <div className="ub-scroll">
        <div className={`ub-stage ${bgMap ? 'has-bg' : ''}`} ref={stage}>
          {bgMap && <HomeMap reducedMotion={reduced} hush={firstLook} />}
          <div className="ub-canvas">
            <header className="ub-head">
              <span className="ub-mark">{BILLBOARD.wordmark}</span>
              <span className="ub-tribute">{TRIBUTE_LONG}</span>
              {/* beside the phone nothing is pressed: on the second screen these live in the phone's About tab */}
              <nav className="ub-head-links" aria-label="Elsewhere" inert={desk && arrived ? true : undefined}>
                <button type="button" onClick={askMiniRam}>
                  Ask Mini Ram
                </button>
                {PROFILE.resume && (
                  <a href={PROFILE.resume} download>
                    {BILLBOARD.resume}
                  </a>
                )}
                {/* no prefetch: fetching the main site ahead of time also pulled its 200 KB portrait into this page */}
                <Link href="/" prefetch={false}>
                  Main site
                </Link>
                <button type="button" className="ub-theme" role="switch" aria-checked={dark} aria-label="Dark theme" title={dark ? 'Switch to light' : 'Switch to dark'} onClick={() => chooseDark(!dark)}>
                  <Icon name={dark ? 'sun' : 'moon'} size={18} />
                </button>
              </nav>
            </header>

            <main id="main" className="ub-main" tabIndex={-1}>
            {/* first screen: who Ram is, what he did, one number, and the four things a visitor came for, one tap each */}
            <section className="ub-bill" aria-label="Introduction" inert={desk && arrived ? true : undefined}>
              <div className="ub-bill-copy">
                {BILLBOARD.statuses.map((s) => (
                  <p key={s} className="ub-status">
                    {tick}
                    {s}
                  </p>
                ))}
                <h1 className="ub-h1">
                  {BILLBOARD.headline.before} <span className="ub-2min">{BILLBOARD.headline.badge}</span> {BILLBOARD.headline.after}
                </h1>
                {/* the sentence and the "100 drivers" line were here; Ram asked for them to go on 24 Nov 2026. They still feed the page's description and its share image */}
                {/* one line on who Ram is and three results, added 4 Dec 2026 after the hiring-manager review: nothing else on this screen says it */}
                <p className="ub-who">
                  <b>{BILLBOARD.who}</b>
                  {HERO_FACTS.map((f) => (
                    <span key={f.trip}>
                      {f.label}: <b>{f.value}</b>
                    </span>
                  ))}
                </p>
                <div className="ub-acts">
                  <Link className="ub-btn solid" href={caseHref('trucost')}>
                    {BILLBOARD.caseStudy}
                  </Link>
                  <Link className="ub-btn line" href={PROPOSAL_HREF}>
                    {BILLBOARD.proposal}
                  </Link>
                </div>
                <nav className="ub-quick" aria-label="Shortcuts">
                  {PROFILE.resume && (
                    <a className="ub-link" href={PROFILE.resume} download>
                      {BILLBOARD.resume}
                    </a>
                  )}
                  <a className="ub-link" href={mailto}>
                    {BILLBOARD.contact}
                  </a>
                  <Link className="ub-link" href={WORK_HREF}>
                    All work
                  </Link>
                  <a className="ub-link" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                </nav>
                {/* phone widths: the app is the next screen down, and this says so */}
                <a className="ub-hint" href="#app">
                  The app is just below
                  <Icon name="chevDown" size={16} w={2.4} />
                </a>
              </div>
            </section>

            {/* after the scroll: the phone crosses to the left; beside it the context, then the map */}
            {/* first visit, nothing tapped yet: this side steps back so the tutorial in the phone is the one thing to follow */}
            <div className={`ub-arrived ${firstLook ? 'hush' : ''}`} inert={firstLook ? true : undefined}>
              {desk && <StagePanel app={ride} persona={persona} reducedMotion={reduced} />}
            </div>

            {/* the cloud is for screens without the map; on the map, the place's own card opens instead */}
            {desk && arrived && ride.peek && !ride.sheet && !ride.route && ride.where !== 'search' && <HoverTip trip={ride.peek.trip} y={ride.peek.y} />}

            <div className="ub-phone" id="app" ref={app}>
              {/* phone widths: the app starts here, and the way past it is said first */}
              <div className="ub-frame">
                <div className="ub-glass" inert={desk && !arrived ? true : undefined}>
                  <PhoneApp ref={phone} persona={persona} onPersona={setPersona} dark={dark} onDark={chooseDark} app={ride} reducedMotion={reduced} live={arrived} desk={desk} />
                </div>
              </div>
              {desk && arrived && <ClickTip />}
            </div>

            </main>

            {/* phone widths only: the same four ways out, after the app. On a laptop they are on the first screen and in the panel */}
            <footer className="ub-foot">
              <nav aria-label="Shortcuts, again">
                <Link href={caseHref('trucost')}>TruCost case study</Link>
                <Link href={PROPOSAL_HREF}>{BILLBOARD.proposal}</Link>
                {PROFILE.resume && (
                  <a href={PROFILE.resume} download>
                    {BILLBOARD.resume}
                  </a>
                )}
                <a href={mailto}>Contact</a>
              </nav>
              <small>{TRIBUTE_LONG}</small>
            </footer>
          </div>
        </div>
      </div>
      <ProjectDialog
        id={ride.project}
        arrived={!!ride.project && ride.arrivedAt === ride.project}
        coach={guideOver ? undefined : GUIDE.ride.card}
        onClose={() => ride.setProject(null)}
        onRide={(id) => {
          ride.setProject(null);
          toPhone(() => ride.ride(id));
        }}
        onReserve={() => {
          ride.setProject(null);
          toPhone(() => ride.openSheet('reserve'));
        }}
      />
      {children}
    </div>
  );
}
