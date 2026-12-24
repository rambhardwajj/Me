'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { PROFILE } from '@/lib/data';
import { STOPS, STOP_LINE, STOP_TITLE, monthLabel, rideEvents, stop, stopsOf, type StopId } from '@/lib/career';
import { CASE_BOARD, getCase } from '@/lib/uber-cases';
import { GEO_HOME } from '@/lib/uber-geo';
import { PORTRAIT, stopPhoto, stopStory, tripPhotos, type Photo } from '@/lib/uber-photos';
import { ABOUT, ACCOUNT, EXPERIENCE, INBOX_SOURCE, LOST_PARTS, LOST_READY, PERSONAS, PROJECT_SITE, RECOMMENDATIONS, RESERVE, SERVICES, SKILLS, trip } from '@/lib/uber';
import { BADGE, CAPTAIN_BADGES, CHANGES, GRID, GUIDE, HOME, LINES, MEET, METRO, PLACES, PROFILE_TAB, RIDE, SAFETY, STATIONS, STUDIES, TABS, WORK, caseAt, lineOf, vehiclesFor, type PlaceId, type Station, type Vehicle } from '@/lib/rapido';
import { rideMs } from '@/components/uber/Corridor';
import { Pict } from '@/components/uber/icons';
import Mark from '@/components/uber/Mark';
import StreetMap from '@/components/uber/StreetMap';
import { PinArt, Radar, ReadArt, RingPin, Sign, VehicleIcon } from './icons';
import { booked, type Rapido, type Screen, type TabId } from './useRapido';

const fill = (s: string, x: string | number) => s.replace(/\{(name|v|n)\}/, String(x));
const when = (s: Station) => (s.type === 'you' ? 'Now' : s.monthAssumed ? s.when.slice(0, 4) : monthLabel(s.when, true));
/** The year a place belongs to: where a ride app shows how far away it is. */
const yearOf = (id: PlaceId) => {
  const t = trip(id);
  return stop(t.to === 'you' ? t.from : t.to).when.slice(0, 4);
};
const YOU = stop('you');
const mailto = (subject: string) => `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}`;
const askMini = () => window.dispatchEvent(new Event('mini-ram:open'));

function Shot({ photo, className = '' }: { photo: Photo; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`${className} ${photo.contain ? 'contain' : ''}`} src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />;
}
/** A place's picture: its first photo, or its logo where Ram has no photo of it yet. */
function Pic({ id, size }: { id: PlaceId; size: number }) {
  const p = tripPhotos(id)[0];
  return p ? <Shot photo={p} /> : <Mark id={id} size={size} />;
}

/* ------------------------------------------------------------------ saved places: the heart on a row */

const SAVED_KEY = 'rapido-saved';
const savedSubs = new Set<() => void>();
const readSaved = () => {
  try {
    return window.localStorage.getItem(SAVED_KEY) ?? '';
  } catch {
    return '';
  }
};
function useSaved() {
  const raw = useSyncExternalStore(
    (cb) => {
      savedSubs.add(cb);
      return () => savedSubs.delete(cb);
    },
    readSaved,
    () => '',
  );
  const list = raw ? (raw.split(',') as PlaceId[]) : [];
  const toggle = (id: PlaceId) => {
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    try {
      window.localStorage.setItem(SAVED_KEY, next.join(','));
    } catch {}
    savedSubs.forEach((f) => f());
  };
  return [list, toggle] as const;
}

function Bar({ title, app, home }: { title: string; app: Rapido; home?: boolean }) {
  return (
    <header className="rd-bar">
      <button type="button" className="rd-circle" onClick={app.back} aria-label="Back">
        <Sign name="chevL" size={20} w={2} />
      </button>
      <h2 tabIndex={-1}>{title}</h2>
      {home && (
        <button type="button" className="rd-circle rd-home-btn" onClick={() => app.go({ s: 'home' })} aria-label="Home">
          <Sign name="home" size={20} />
        </button>
      )}
    </header>
  );
}

/** Back, at the head of a tab. */
function TabBack({ app }: { app: Rapido }) {
  return (
    <button type="button" className="rd-circle rd-tabback" onClick={app.back} aria-label="Back to Home">
      <Sign name="chevL" size={20} w={2} />
    </button>
  );
}

/** Where Back goes from each step of a ride. */
const BACK_TO = { choose: 'Back', pickup: 'Back to the rides', finding: 'Back to the pickup point', captain: 'Back to the pickup point', riding: 'Back to the captain' } as const;

function Share({ label, className = 'rd-line', icon }: { label: string; className?: string; icon?: boolean }) {
  const [done, setDone] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) return await navigator.share({ url, title: document.title });
      await navigator.clipboard.writeText(url);
      setDone(true);
      window.setTimeout(() => setDone(false), 2200);
    } catch {}
  };
  return (
    <button type="button" className={className} onClick={share} aria-live="polite" aria-label={icon ? (done ? RIDE.tip.copied : label) : undefined}>
      {(icon || className === 'rd-line') && <Sign name={done ? 'check' : 'share'} size={icon ? 20 : 18} />}
      {!icon && (done ? RIDE.tip.copied : label)}
      {!icon && className !== 'rd-line' && <Sign name="chev" size={13} w={2.4} />}
    </button>
  );
}

/* ------------------------------------------------------------------ Home */

function Home({ app, reduced }: { app: Rapido; reduced: boolean }) {
  const [saved, toggle] = useSaved();
  const open = (id: PlaceId) => app.go({ s: 'choose', id });
  const point = (id: PlaceId) => ({ onMouseEnter: () => app.setHot(id), onMouseLeave: () => app.setHot(null), onFocus: () => app.setHot(id), onBlur: () => app.setHot(null) });
  return (
    <div className="rd-scroll rd-homepage">
      <h2 className="sr" tabIndex={-1}>
        {TABS[0].name}
      </h2>
      <div className="rd-strip" aria-hidden="true">
        <StreetMap from="st-dominics" to="you" browse pinsOnly reducedMotion={reduced} />
        <p className="rd-at">
          <b>{HOME.at.name}</b> {HOME.at.line}
        </p>
        <RingPin kind="pickup" size={22} />
      </div>
      <div className="rd-homesheet">
        <i className="rd-grab" aria-hidden="true" />
        <div className="rd-stick">
          <button type="button" className="rd-where" data-guide-at="where" onClick={() => app.go({ s: 'search' })}>
            <Sign name="search" size={18} w={2.2} />
            {HOME.where}
          </button>
        </div>
        <ul className="rd-recent" data-guide-at="drops">
          {WORK.map((id) => {
            const t = trip(id);
            const on = saved.includes(id);
            return (
              <li key={id}>
                <button type="button" className="rd-rec" onClick={() => open(id)} {...point(id)}>
                  <span className="rd-rec-when">
                    <Sign name="recent" size={18} w={1.5} />
                    <small>{yearOf(id)}</small>
                  </span>
                  <span className="rd-rec-text">
                    <b>
                      {t.name}
                      {BADGE[id] && <em className="rd-badge g">{BADGE[id]}</em>}
                    </b>
                    <small>{t.sub}</small>
                  </span>
                </button>
                <button type="button" className={`rd-heart ${on ? 'on' : ''}`} aria-pressed={on} aria-label={fill(on ? HOME.unsave : HOME.save, t.name)} onClick={() => toggle(id)}>
                  <Sign name="heart" size={22} w={1.8} />
                </button>
              </li>
            );
          })}
        </ul>
        <div className="rd-grid" aria-label={HOME.projects} role="group">
          {GRID.map((id) => (
            <button key={id} type="button" className="rd-tile" onClick={() => open(id)} {...point(id)}>
              <span>
                <Pic id={id} size={56} />
              </span>
              <b>{trip(id).name}</b>
            </button>
          ))}
          <button type="button" className="rd-tile other" onClick={() => app.go({ s: 'search' })}>
            <i>
              <Sign name="search" size={22} w={2} />
            </i>
            <b>{HOME.other}</b>
          </button>
        </div>
        <header className="rd-head">
          <h3>{HOME.explore}</h3>
          <button type="button" onClick={() => app.go({ s: 'services' })}>
            {HOME.all}
            <Sign name="chev" size={18} w={1.6} />
          </button>
        </header>
        <div className="rd-explore" data-guide-at="explore">
          {SERVICES.main.map((x) => (
            <button key={x.name} type="button" onClick={() => open(x.trip as PlaceId)}>
              <span>
                <Pict name={x.icon} size={36} />
              </span>
              <b>{x.name}</b>
            </button>
          ))}
        </div>
        <button type="button" className="rd-vouch-card" onClick={() => app.go({ s: 'safety' })}>
          <span>
            <b>{SAFETY.open}</b>
            <small>{INBOX_SOURCE}</small>
          </span>
          <span className="rd-faces" aria-hidden="true">
            {RECOMMENDATIONS.map((m) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={m.from} src={m.face} alt="" width={36} height={36} loading="lazy" />
            ))}
          </span>
        </button>
        <h3 className="rd-h3">{HOME.places}</h3>
        <div className="rd-places">
          {STUDIES.map((id) => (
            <button key={id} type="button" onClick={() => open(id)} {...point(id)}>
              <span>
                <Pic id={id} size={64} />
              </span>
              <b>{trip(id).name}</b>
            </button>
          ))}
        </div>
        <footer className="rd-footer">
          <div aria-hidden="true">
            <VehicleIcon name="bike" size={86} />
            <VehicleIcon name="auto" size={70} />
            <VehicleIcon name="cab" size={96} />
          </div>
          <strong>{HOME.hashtag}</strong>
        </footer>
      </div>
    </div>
  );
}

function PlaceRow({ id, onPick }: { id: PlaceId; onPick: (id: PlaceId) => void }) {
  const t = trip(id);
  return (
    <button type="button" className="rd-row" onClick={() => onPick(id)}>
      <Mark id={id} size={40} />
      <span>
        <b>{t.name}</b>
        <small>{t.sub}</small>
      </span>
      <Sign name="chev" size={16} w={2} />
    </button>
  );
}

function Search({ at, app }: { at: Extract<Screen, { s: 'search' }>; app: Rapido }) {
  const [q, setQ] = useState('');
  const [saved] = useSaved();
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => box.current?.focus({ preventScroll: true }), []);
  const k = q.trim().toLowerCase();
  const found = PLACES.filter((id) => !k || `${trip(id).name} ${trip(id).sub} ${trip(id).pickup}`.toLowerCase().includes(k));
  const mine = found.filter((id) => saved.includes(id));
  const rest = found.filter((id) => !saved.includes(id));
  const pick = (id: PlaceId) => app.go({ s: 'choose', id, v: at.v });
  return (
    <>
      <Bar title={RIDE.search.title} app={app} />
      <label className="rd-input">
        <Sign name="search" size={18} w={2.2} />
        <input ref={box} value={q} onChange={(e) => setQ(e.target.value)} placeholder={RIDE.search.placeholder} aria-label={RIDE.search.placeholder} />
      </label>
      <div className="rd-scroll rd-pad">
        {mine.length > 0 && <h3 className="rd-h3">{RIDE.search.saved}</h3>}
        {mine.map((id) => (
          <PlaceRow key={id} id={id} onPick={pick} />
        ))}
        {mine.length > 0 && rest.length > 0 && <hr className="rd-dash" />}
        {rest.map((id) => (
          <PlaceRow key={id} id={id} onPick={pick} />
        ))}
        {!found.length && <p className="rd-none">{RIDE.search.none}</p>}
      </div>
    </>
  );
}

/** /uber's Services screen: what Ram can be booked for. Each one opens the work behind it. */
function Services({ app }: { app: Rapido }) {
  return (
    <>
      <Bar title={SERVICES.title} app={app} />
      <div className="rd-scroll rd-pad">
        <h3 className="rd-h3">{SERVICES.book}</h3>
        {SERVICES.main.map((x) => (
          <button key={x.name} type="button" className="rd-row" onClick={() => app.go({ s: 'choose', id: x.trip as PlaceId })}>
            <Pict name={x.icon} size={40} />
            <span>
              <b>{x.name}</b>
              <small>{x.line}</small>
            </span>
            <Sign name="chev" size={16} w={2} />
          </button>
        ))}
        <h3 className="rd-h3">{SERVICES.also}</h3>
        {SERVICES.more.map((x) => (
          <button key={x.name} type="button" className="rd-row" onClick={() => app.go({ s: 'choose', id: x.trip as PlaceId })}>
            <Pict name={x.icon} size={40} />
            <span>
              <b>{x.name}</b>
              <small>{trip(x.trip).name}</small>
            </span>
            <Sign name="chev" size={16} w={2} />
          </button>
        ))}
        <h3 className="rd-h3">{HOME.skills}</h3>
        <dl className="rd-skills">
          {SKILLS.map((k) => (
            <div key={k.name}>
              <dt>{k.name}</dt>
              <dd>
                <b>{k.value}</b> {k.line}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ the ride */

type RideScreen = Exclude<Extract<Screen, { id: PlaceId }>, { s: 'arrived' }>;
type Over = null | 'details' | 'reasons' | 'sure' | 'done';

const stopCount = (n: number) => (n === 0 ? RIDE.choose.stops.none : n === 1 ? RIDE.choose.stops.one : fill(RIDE.choose.stops.many, n));

/** The list of a ride's ends and the stops between them. */
function Way({ id, passed, big, onChange }: { id: PlaceId; passed?: Set<StopId>; big?: boolean; onChange?: () => void }) {
  const t = trip(id);
  return (
    <ol className={`rd-way ${big ? 'big' : ''}`}>
      <li className="end">
        <RingPin kind="pickup" size={big ? 18 : 14} />
        <b>{YOU.note}</b>
        <small>{GEO_HOME.city}</small>
      </li>
      {rideEvents(t).map((s) => (
        <li key={s.id} className={passed?.has(s.id) ? 'seen' : ''}>
          <i aria-hidden="true" />
          <span>{s.name}</span>
          <small>{s.when.slice(0, 4)}</small>
        </li>
      ))}
      <li className="end">
        <RingPin kind="drop" size={big ? 18 : 14} />
        <b>{t.name}</b>
        <small>{t.sub}</small>
        {onChange && (
          <button type="button" className="rd-edit" onClick={onChange} aria-label={RIDE.details.change}>
            <Sign name="pencil" size={20} />
          </button>
        )}
      </li>
    </ol>
  );
}

/** The options to choose from. It loads for a moment, as prices do. */
function Choose({ id, pick, setPick, app, reduced }: { id: PlaceId; pick: Vehicle; setPick: (v: Vehicle) => void; app: Rapido; reduced: boolean }) {
  const options = vehiclesFor(id);
  const chosen = options.find((o) => o.id === pick) ?? options[0];
  const [ready, setReady] = useState(reduced);
  useEffect(() => {
    const x = window.setTimeout(() => setReady(true), reduced ? 0 : 900);
    return () => window.clearTimeout(x);
  }, [reduced]);
  const n = rideEvents(trip(id)).length;
  const stops = stopCount(n);
  if (!ready)
    return (
      <>
        <div className="rd-sheet-body">
          <h2 className="sr" tabIndex={-1}>
            {RIDE.choose.title}
          </h2>
          <div className="rd-skel" aria-hidden="true">
            {options.map((o) => (
              <p key={o.id}>
                <i />
                <span>
                  <i />
                  <i />
                  <i />
                </span>
                <i />
              </p>
            ))}
          </div>
        </div>
        <div className="rd-sheet-foot" aria-hidden="true">
          <div className="rd-pay skel">
            <i />
            <i />
          </div>
          <div className="rd-book skel" />
        </div>
      </>
    );
  return (
    <>
      <div className="rd-sheet-body">
        <h2 className="sr" tabIndex={-1}>
          {RIDE.choose.title}
        </h2>
        <div className="rd-opts" role="radiogroup" aria-label={RIDE.choose.title}>
          {options.map((v) => {
            const on = chosen.id === v.id;
            return (
              <label key={v.id} className={on ? 'on' : ''}>
                <input type="radio" name="vehicle" value={v.id} checked={on} onChange={() => setPick(v.id)} />
                <VehicleIcon name={v.id} size={48} />
                <span>
                  <b>
                    {v.name}
                    {v.badge && <em className="rd-badge g">{v.badge}</em>}
                  </b>
                  {on && <small>{v.line}</small>}
                  <small>{on ? `${v.time} • ${stops}` : `${v.time} • ${v.line}`}</small>
                </span>
                <strong>{RIDE.choose.fare}</strong>
              </label>
            );
          })}
          {id === 'trucost' && (
            <div className="rd-soon">
              <VehicleIcon name="cab" size={48} />
              <span>
                <b>
                  {RIDE.choose.premium.name}
                  <em className="rd-badge p">{RIDE.choose.premium.badge}</em>
                </b>
                <small>{RIDE.choose.premium.line}</small>
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="rd-sheet-foot">
        <div className="rd-pay">
          <p>
            <Sign name="free" size={22} />
            <span>
              <b>{RIDE.choose.pay.name}</b>
              <small>{RIDE.choose.pay.line}</small>
            </span>
          </p>
          <button type="button" onClick={() => app.go({ s: 'meet' })}>
            <Sign name="percent" size={22} />
            <b>{RIDE.choose.offers}</b>
            <Sign name="chev" size={14} w={2} />
          </button>
        </div>
        <button type="button" className="rd-book" onClick={() => app.book(id, chosen.id)}>
          {fill(RIDE.choose.book, chosen.name)}
        </button>
      </div>
    </>
  );
}

function Pickup({ at, app, reduced }: { at: Extract<Screen, { s: 'pickup' }>; app: Rapido; reduced: boolean }) {
  const t = trip(at.id);
  const [busy, setBusy] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const confirm = () => {
    if (busy) return;
    setBusy(true);
    timer.current = window.setTimeout(() => app.search(at.id, at.v), reduced ? 0 : 500);
  };
  return (
    <div className="rd-sheet-body rd-pk">
      <div className="rd-pk-head">
        <PinArt />
        <div>
          <h2 tabIndex={-1}>{RIDE.pickup.title}</h2>
          <p>{RIDE.pickup.line}</p>
        </div>
      </div>
      <div className="rd-pk-card">
        <b>{YOU.note}</b>
        <small>
          {GEO_HOME.city} to {t.name}: {t.pickup}
        </small>
      </div>
      <button type="button" className="rd-rect" onClick={confirm} aria-busy={busy}>
        {busy ? <i className="rd-spin" role="status" aria-label={RIDE.pickup.confirm} /> : RIDE.pickup.confirm}
      </button>
    </div>
  );
}

function Searching({ at, app, onDetails, reduced }: { at: Extract<Screen, { s: 'finding' }>; app: Rapido; onDetails: () => void; reduced: boolean }) {
  const options = vehiclesFor(at.id);
  const [want, setWant] = useState<Vehicle>(at.v);
  const [cards, setCards] = useState(reduced);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const a = window.setTimeout(() => setCards(true), reduced ? 0 : 350);
    const b = window.setTimeout(() => setSmall(true), 3000);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [reduced]);
  const choose = (v: Vehicle) => {
    setWant(v);
    app.setHold(v !== at.v);
  };
  return (
    <>
      <div className="rd-sheet-body rd-sr">
        <h2 tabIndex={-1} aria-live="polite">
          {app.found ? RIDE.searching.found : RIDE.searching.title}
        </h2>
        <div className={`rd-prog ${app.hold ? 'held' : ''} ${app.found ? 'full' : ''}`} style={{ '--ms': `${app.searchMs}ms` } as CSSProperties} aria-hidden="true">
          <i key={app.hold ? 'held' : app.rideNo} />
        </div>
        <div className="rd-fare">
          <VehicleIcon name={at.v} size={44} />
          <span>
            <small>{RIDE.searching.fare}</small>
            <b>{RIDE.searching.amount}</b>
          </span>
          <button type="button" className="rd-pill" onClick={onDetails}>
            {RIDE.searching.details}
          </button>
        </div>
        <hr className="rd-dash wide" />
        {!cards ? (
          <Radar />
        ) : (
          options.length > 1 && (
            <div className="rd-more">
              <div>
                <ReadArt />
                <p>
                  <b>{RIDE.searching.more.title}</b>
                  <small>{RIDE.searching.more.line}</small>
                </p>
              </div>
              <div className="rd-chips" role="radiogroup" aria-label={RIDE.searching.more.title}>
                {options.map((v) => (
                  <button key={v.id} type="button" role="radio" aria-checked={want === v.id} className={want === v.id ? 'on' : ''} onClick={() => choose(v.id)}>
                    {v.name}
                    <small>{v.time}</small>
                  </button>
                ))}
              </div>
              {want !== at.v && (
                <button type="button" className="rd-book sm" onClick={() => app.search(at.id, want)}>
                  {fill(RIDE.searching.more.again, options.find((o) => o.id === want)!.name)}
                </button>
              )}
              <p className="rd-more-foot">{RIDE.searching.more.foot}</p>
            </div>
          )
        )}
        <p className="rd-issue">
          <span>{RIDE.searching.hurry}</span>
          <button type="button" onClick={app.skipSearch}>
            {RIDE.searching.skip}
            <Sign name="chev" size={13} w={2.4} />
          </button>
        </p>
      </div>
      <button type="button" className={`rd-active ${small ? 'small' : ''}`} onClick={onDetails} aria-label={`1 ${RIDE.searching.active}`}>
        <i>1</i>
        <span>{RIDE.searching.active}</span>
      </button>
    </>
  );
}

function CaptainFace({ reduced }: { reduced: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const x = window.setInterval(() => setI((n) => (n + 1) % CAPTAIN_BADGES.length), 2600);
    return () => window.clearInterval(x);
  }, [reduced]);
  return (
    <span className="rd-cap-face">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={PORTRAIT.src} alt="" width={54} height={54} />
      <em key={i}>
        <span>{CAPTAIN_BADGES[i]}</span>
        <Sign name="shield" size={16} />
      </em>
    </span>
  );
}

function Eta({ id, children }: { id: PlaceId; children: ReactNode }) {
  return (
    <div className="rd-eta">
      <div>{children}</div>
      <span>
        <Pic id={id} size={40} />
      </span>
    </div>
  );
}

function Captain({ at, app, onDetails, reduced }: { at: Extract<Screen, { s: 'captain' }>; app: Rapido; onDetails: () => void; reduced: boolean }) {
  return (
    <>
      <div className="rd-sheet-body rd-cp">
        <p className="rd-banner">
          <Sign name="seal" size={18} />
          {RIDE.captain.banner}
        </p>
        <Eta id={at.id}>
          <h2 tabIndex={-1}>
            {RIDE.captain.title} <em>{RIDE.captain.now}</em>
          </h2>
          <p>{RIDE.captain.line}</p>
        </Eta>
        <div className="rd-pinrow">
          <span>{RIDE.pin.label}</span>
          <p aria-label={`PIN ${RIDE.pin.value}`}>
            {[...RIDE.pin.value].map((d, i) => (
              <b key={i} aria-hidden="true">
                {d}
              </b>
            ))}
          </p>
        </div>
        <div className="rd-cap">
          <p>
            <b>{ACCOUNT.name}</b>
            <small>{RIDE.captain.role}</small>
          </p>
          <CaptainFace reduced={reduced} />
          <div>
            <a className="rd-circle line" href={mailto(MEET.subject)} aria-label={RIDE.captain.mail}>
              <Sign name="mail" size={18} />
            </a>
            <button type="button" className="rd-msg" onClick={askMini}>
              <Sign name="message" size={18} />
              {RIDE.captain.message}
            </button>
          </div>
        </div>
        <div className="rd-from">
          <p>
            <small>{RIDE.captain.from}</small>
            <b>
              {YOU.note}, {GEO_HOME.city}
            </b>
          </p>
          <button type="button" className="rd-pill" onClick={onDetails}>
            {RIDE.searching.details}
          </button>
        </div>
        <hr className="rd-dash" />
        <p className="rd-issue">
          <i aria-hidden="true">?</i>
          <span>{RIDE.captain.like}</span>
          <Share label={RIDE.captain.share} className="rd-link" />
        </p>
      </div>
      <div className="rd-sheet-foot">
        <button type="button" className="rd-book" onClick={app.sharePin}>
          {RIDE.pin.start}
        </button>
      </div>
    </>
  );
}

function Riding({ at, app, passed, onDetails }: { at: Extract<Screen, { s: 'riding' }>; app: Rapido; passed: Set<StopId>; onDetails: () => void }) {
  const t = trip(at.id);
  return (
    <>
      <div className="rd-sheet-body rd-cp">
        <Eta id={at.id}>
          <h2 tabIndex={-1}>
            {RIDE.onWay.title} <em>{t.name}</em>
          </h2>
          <p>{RIDE.onWay.line}</p>
        </Eta>
        <Way id={at.id} passed={passed} />
        <div className="rd-from">
          <p>
            <small>{RIDE.captain.role}</small>
            <b>{ACCOUNT.name}</b>
          </p>
          <button type="button" className="rd-pill" onClick={onDetails}>
            {RIDE.searching.details}
          </button>
        </div>
      </div>
      <div className="rd-sheet-foot">
        <button type="button" className="rd-book" onClick={app.skipRide}>
          {RIDE.onWay.skip}
        </button>
      </div>
    </>
  );
}

/** Trip details, and the three steps of cancelling: sheets that rise over the ride. */
function Overlay({ over, setOver, at, v, app }: { over: Exclude<Over, null>; setOver: (o: Over) => void; at: RideScreen; v: Vehicle; app: Rapido }) {
  const [why, setWhy] = useState<string | null>(null);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    box.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [over]);
  const close = () => setOver(over === 'done' ? null : over === 'sure' ? 'reasons' : over === 'reasons' ? 'details' : null);
  const name = vehiclesFor(at.id).find((o) => o.id === v)?.name ?? '';
  return (
    <>
      <div className="rd-dim" onClick={over === 'done' ? undefined : () => setOver(null)} />
      <section
        ref={box}
        key={over}
        className={`rd-over o-${over}`}
        role="dialog"
        aria-modal="true"
        aria-label={over === 'details' ? RIDE.searching.details : RIDE.cancel.title}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && over !== 'done') close();
        }}
      >
        {over === 'details' && (
          <>
            <button type="button" className="rd-circle rd-over-x" onClick={() => setOver(null)} aria-label={RIDE.details.close}>
              <Sign name="x" size={18} w={2.2} />
            </button>
            <header>
              <VehicleIcon name={v} size={40} />
              <h2 tabIndex={-1}>{name}</h2>
            </header>
            <h3>{RIDE.details.places}</h3>
            <div className="rd-over-scroll">
              <Way id={at.id} big onChange={() => app.go({ s: 'search', v })} />
            </div>
            <div className="rd-band" />
            <p className="rd-total">
              <span>{RIDE.details.fare}</span>
              <b>{RIDE.choose.fare}</b>
            </p>
            <p className="rd-payline">
              <Sign name="free" size={26} />
              {RIDE.details.pay}
            </p>
            {booked(at) && (
              <button type="button" className="rd-cancel" onClick={() => setOver('reasons')}>
                {RIDE.details.cancel}
              </button>
            )}
          </>
        )}
        {over === 'reasons' && (
          <>
            <button type="button" className="rd-backpill" onClick={close}>
              <Sign name="chevL" size={18} w={2.2} />
              {RIDE.cancel.back}
            </button>
            <h2 tabIndex={-1}>{RIDE.cancel.title}</h2>
            <p className="rd-over-sub">{RIDE.cancel.line}</p>
            <div className="rd-reasons" role="radiogroup" aria-label={RIDE.cancel.title}>
              {RIDE.cancel.reasons.map((r) => (
                <label key={r}>
                  <input type="radio" name="why" checked={why === r} onChange={() => setWhy(r)} />
                  <span>{r}</span>
                  <i aria-hidden="true">
                    <Sign name="check" size={14} w={3} />
                  </i>
                </label>
              ))}
            </div>
            <button type="button" className="rd-rect" disabled={!why} onClick={() => setOver('sure')}>
              {RIDE.cancel.next}
            </button>
          </>
        )}
        {over === 'sure' && (
          <>
            <button type="button" className="rd-backpill" onClick={close}>
              <Sign name="chevL" size={18} w={2.2} />
              {RIDE.cancel.back}
            </button>
            <header className="rd-sure">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={PORTRAIT.src} alt="" width={36} height={36} />
              <h2 tabIndex={-1}>{RIDE.cancel.sure}</h2>
            </header>
            <p className="rd-ask">{RIDE.cancel.ask}</p>
            <div className="rd-two">
              <button
                type="button"
                className="rd-rect grey"
                onClick={() => {
                  setOver('done');
                  app.go({ s: 'choose', id: at.id });
                }}
              >
                {RIDE.cancel.yes}
              </button>
              <button type="button" className="rd-rect" onClick={() => setOver(null)}>
                {RIDE.cancel.no}
              </button>
            </div>
          </>
        )}
        {over === 'done' && (
          <div className="rd-done">
            <i aria-hidden="true">
              <Sign name="check" size={18} w={3} />
            </i>
            <h2 tabIndex={-1}>{RIDE.cancel.done}</h2>
            <button type="button" className="rd-rect" onClick={() => setOver(null)}>
              {RIDE.cancel.ok}
            </button>
          </div>
        )}
      </section>
    </>
  );
}

/** From choosing a ride to the last metre of it: one map, and a sheet over its lower part that changes. */
function RideFlow({ at, app, reduced }: { at: RideScreen; app: Rapido; reduced: boolean }) {
  const t = trip(at.id);
  const [pick, setPick] = useState<Vehicle>(at.s === 'choose' ? (at.v ?? 'bike') : at.v);
  const v = at.s === 'choose' ? pick : at.v;
  const [over, setOver] = useState<Over>(null);
  const [tall, setTall] = useState({ at: '', on: false });
  const isTall = tall.at === at.s && tall.on;
  const [passed, setPassed] = useState<{ drive: string | null; ids: Set<StopId> }>({ drive: null, ids: new Set() });
  const [centre, setCentre] = useState(0);
  const sheet = useRef<HTMLDivElement>(null);
  const [pad, setPad] = useState(420);
  const free = useRef(true);
  useEffect(() => {
    free.current = !isTall;
  }, [isTall]);
  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    // the map keeps the route clear of the sheet at rest; a sheet pulled up tall covers it and the map stays put
    const ro = new ResizeObserver(() => free.current && !el.classList.contains('drag') && setPad(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  /* the handle: a tap flips the sheet between its two heights, a drag carries it */
  const drag = useRef<{ y: number; k: number } | null>(null);
  const dragged = useRef(false);
  const grab = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      const el = sheet.current!;
      drag.current = { y: e.clientY, k: el.getBoundingClientRect().height / el.offsetHeight || 1 };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      const d = drag.current;
      if (!d) return;
      const dy = (e.clientY - d.y) / d.k;
      if (Math.abs(dy) < 4) return;
      sheet.current!.classList.add('drag');
      sheet.current!.style.setProperty('--drag', `${dy}px`);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      const d = drag.current;
      drag.current = null;
      if (!d) return;
      const dy = (e.clientY - d.y) / d.k;
      sheet.current!.classList.remove('drag');
      sheet.current!.style.removeProperty('--drag');
      dragged.current = Math.abs(dy) >= 4;
      if (Math.abs(dy) >= 24) setTall({ at: at.s, on: dy < 0 });
    },
    onPointerCancel: () => {
      drag.current = null;
      sheet.current?.classList.remove('drag');
    },
    onClick: () => {
      // a key press or a plain tap; a drag has already been dealt with
      if (!dragged.current) setTall({ at: at.s, on: !isTall });
      dragged.current = false;
    },
  };
  const canGrow = at.s === 'choose' || at.s === 'captain' || at.s === 'riding';
  const cancelled = over === 'done';
  const seen = passed.drive === app.drive ? passed.ids : new Set<StopId>();
  return (
    <div className={`rd-ride s-${at.s}`} style={{ '--pad': `${pad}px` } as CSSProperties}>
      <StreetMap
        ride={t}
        from={t.from}
        to={t.to}
        vehicle={v === 'bike' ? 'bike' : 'car'}
        pad={{ top: app.guide === null ? 60 : 150, bottom: pad }}
        movable
        searching={at.s === 'finding'}
        zoomOnCar={booked(at)}
        drive={app.drive}
        skip={app.skip}
        pace={rideMs(t)}
        onPass={(id) => setPassed((p) => ({ drive: app.drive, ids: new Set([...(p.drive === app.drive ? p.ids : []), id]) }))}
        onDone={app.arrive}
        reducedMotion={reduced}
        recentre={centre}
      />
      <button type="button" className="rd-circle rd-float" onClick={app.back} aria-label={BACK_TO[at.s]}>
        <Sign name={at.s === 'choose' ? 'chevL' : 'arrowL'} size={20} w={2} />
      </button>
      <div className="rd-mapbtns">
        <button type="button" className="rd-circle" onClick={() => setCentre((n) => n + 1)} aria-label="Centre the map">
          <Sign name="locate" size={20} w={1.8} />
        </button>
        {at.s === 'choose' && (
          <button type="button" className="rd-stops" onClick={() => setOver('details')}>
            <Sign name="stop" size={18} />
            {stopCount(rideEvents(t).length)}
          </button>
        )}
        {(at.s === 'captain' || at.s === 'riding') && (
          <p>
            <Share label={RIDE.captain.share} className="rd-circle" icon />
            <button type="button" className="rd-safety" onClick={() => app.go({ s: 'safety' })}>
              <Sign name="shield" size={18} />
              {RIDE.captain.safety}
            </button>
          </p>
        )}
      </div>
      <div className={`rd-sheet s-${at.s} ${isTall ? 'tall' : ''}`} ref={sheet}>
        {canGrow ? <button type="button" className="rd-grab" aria-label={isTall ? 'Lower the sheet' : 'Raise the sheet'} aria-expanded={isTall} {...grab} /> : <i className="rd-grab" aria-hidden="true" />}
        {at.s === 'choose' && !cancelled && <Choose id={at.id} pick={pick} setPick={setPick} app={app} reduced={reduced} />}
        {at.s === 'pickup' && <Pickup at={at} app={app} reduced={reduced} />}
        {at.s === 'finding' && <Searching key={app.rideNo} at={at} app={app} onDetails={() => setOver('details')} reduced={reduced} />}
        {at.s === 'captain' && <Captain at={at} app={app} onDetails={() => setOver('details')} reduced={reduced} />}
        {at.s === 'riding' && <Riding at={at} app={app} passed={seen} onDetails={() => setOver('details')} />}
      </div>
      {over && <Overlay over={over} setOver={setOver} at={at} v={v} app={app} />}
    </div>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="rd-points">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}
function Rows({ rows }: { rows: { label: string; value: string; period?: string }[] }) {
  return (
    <dl className="rd-receipt">
      {rows.map((n) => (
        <div key={n.label}>
          <dt>
            {n.label}
            {n.period ? `, ${n.period}` : ''}
          </dt>
          <dd>{n.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The end of a ride: everything /uber says about the place, as deep as the vehicle that was booked. */
function Arrived({ at, app }: { at: Extract<Screen, { s: 'arrived' }>; app: Rapido }) {
  const t = trip(at.id);
  const P = RIDE.parts;
  const study = at.v === 'cab' ? getCase(at.id) : null;
  const d = study?.detail ?? null;
  const rest = d?.top ? d.work.map((g) => ({ ...g, points: g.points.filter((x) => !d.top!.includes(x)) })).filter((g) => g.points.length) : [];
  const photos = tripPhotos(at.id);
  const job = EXPERIENCE.find((j) => j.trip === at.id);
  const receipt = t.receipt ?? [];
  const own = stopsOf(at.id);
  const site = PROJECT_SITE[at.id];
  const options = vehiclesFor(at.id);
  const deeper = options[options.findIndex((o) => o.id === at.v) + 1];
  const moved = caseAt(at.id);
  const next = PLACES[(PLACES.indexOf(at.id) + 1) % PLACES.length];
  const roles = study?.role ?? job?.roles;
  const extras = (
    <>
      {own.length > 0 && (
        <>
          <h3>{P.stops}</h3>
          <ol className="rd-stoplist">
            {own.map((s) => {
              const tell = stopStory(s.id);
              return (
                <li key={s.id}>
                  <small>{when(s)}</small>
                  <b>{tell.title || s.name}</b>
                  {tell.body && <p>{tell.body}</p>}
                  {tell.points.length > 0 && <Points items={tell.points} />}
                </li>
              );
            })}
          </ol>
        </>
      )}
      {t.learned && t.learned.length > 0 && (
        <>
          <h3>{P.learned}</h3>
          <Points items={t.learned} />
        </>
      )}
      {photos.length > 0 && (
        <>
          <h3>{P.photos}</h3>
          <div className="rd-photos">
            {photos.map((p) => (
              <figure key={p.src}>
                <Shot photo={p} />
                <figcaption>{p.caption}</figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
      {site && !d?.live && (
        <a className="rd-line" href={site.href} target="_blank" rel="noreferrer">
          <Sign name="out" size={18} />
          {site.label}
        </a>
      )}
    </>
  );
  return (
    <>
      <Bar title={t.name} app={app} home />
      <div className="rd-scroll">
        <div className="rd-arr">
          <p className="rd-reached">
            <i aria-hidden="true">
              <Sign name="check" size={13} w={3.4} />
            </i>
            {RIDE.arrived} {t.name}
          </p>
          <div>
            <Mark id={at.id} size={44} />
            <p>
              <b>{t.sub}</b>
              <small>{t.pickup}</small>
            </p>
          </div>
          {t.result && (
            <p className="rd-big">
              <strong>{t.result.value}</strong>
              <span>{t.result.sub}</span>
            </p>
          )}
        </div>
        <div className="rd-body">
          {d ? (
            <>
              {study!.visual && <Shot photo={study!.visual} className="rd-photo" />}
              <p className="rd-lede">{t.blurb}</p>
              {t.problem && (
                <>
                  <h3>{P.problem}</h3>
                  <p>{t.problem}</p>
                </>
              )}
              {roles && (
                <>
                  <h3>{P.role}</h3>
                  <Rows rows={roles.map((r) => ({ label: r.title, value: r.when }))} />
                </>
              )}
              <h3>{P.owned}</h3>
              <p>{d.owned}</p>
              <h3>{P.did}</h3>
              {d.top ? (
                <>
                  <Points items={d.top} />
                  {rest.length > 0 && (
                    <details className="rd-details">
                      <summary>{P.more}</summary>
                      {rest.map((w) => (
                        <section key={w.title}>
                          <h4>{w.title}</h4>
                          <Points items={w.points} />
                        </section>
                      ))}
                    </details>
                  )}
                </>
              ) : (
                d.work.map((w) => (
                  <section key={w.title}>
                    <h4>{w.title}</h4>
                    <Points items={w.points} />
                  </section>
                ))
              )}
              <h3>{P.numbers}</h3>
              <Rows rows={d.numbers} />
              {d.counted && <p className="rd-note">{d.counted}</p>}
              {d.how && (
                <>
                  <h3>{P.how}</h3>
                  <p>{d.how.join(', ')}.</p>
                </>
              )}
              {study!.differently && (
                <>
                  <h3>{P.differently}</h3>
                  <p>{study!.differently}</p>
                </>
              )}
              {d.live && (
                <a className="rd-line" href={d.live.href} target="_blank" rel="noreferrer">
                  <Sign name="out" size={18} />
                  {d.live.label}
                </a>
              )}
              {extras}
            </>
          ) : (
            <>
              {at.v !== 'bike' && <p className="rd-lede">{t.blurb}</p>}
              {t.proof && (
                <p className="rd-proof">
                  <b>{t.proof.title}</b>
                  {t.proof.badge && <em className="rd-badge g">{t.proof.badge}</em>}
                  {t.proof.note && <small>{t.proof.note}</small>}
                </p>
              )}
              {t.surge && (
                <p className="rd-surge">
                  <strong>{t.surge.x}</strong>
                  <span>{t.surge.line}</span>
                </p>
              )}
              {receipt.length > 0 && (
                <>
                  <h3>{P.receipt}</h3>
                  <Rows rows={receipt} />
                </>
              )}
              {at.v !== 'bike' && (
                <>
                  {roles && (
                    <>
                      <h3>{P.role}</h3>
                      <Rows rows={roles.map((r) => ({ label: r.title, value: r.when }))} />
                    </>
                  )}
                  {t.leg && (
                    <>
                      <h3>{P.route}</h3>
                      <Rows rows={t.leg.map((l) => ({ label: l.title, value: l.when }))} />
                    </>
                  )}
                  {t.problem && (
                    <>
                      <h3>{P.problem}</h3>
                      <p>{t.problem}</p>
                    </>
                  )}
                  {t.did && (
                    <>
                      <h3>{P.did}</h3>
                      <Points items={t.did} />
                    </>
                  )}
                  {extras}
                </>
              )}
            </>
          )}
          {deeper && (
            <button type="button" className="rd-deeper" onClick={() => app.go({ s: 'arrived', id: at.id, v: deeper.id })}>
              <VehicleIcon name={deeper.id} size={44} />
              <b>{RIDE.deeper[deeper.id as 'auto' | 'cab']}</b>
              <Sign name="chev" size={16} w={2} />
            </button>
          )}
          {!deeper && moved && (
            <button type="button" className="rd-deeper" onClick={() => app.go({ s: 'arrived', id: moved, v: 'cab' })}>
              <VehicleIcon name="cab" size={44} />
              <b>{fill(RIDE.moved, trip(moved).name)}</b>
              <Sign name="chev" size={16} w={2} />
            </button>
          )}
          <h3>{RIDE.tip.title}</h3>
          <p>{RIDE.tip.line}</p>
          <div className="rd-two">
            <Share label={RIDE.tip.share} />
            <button type="button" className="rd-line" onClick={() => app.go({ s: 'meet' })}>
              <Sign name="calendar" size={18} />
              {RIDE.tip.call}
            </button>
          </div>
          <h3>{RIDE.next}</h3>
          <PlaceRow id={next} onPick={(id) => app.go({ s: 'choose', id })} />
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ the tabs */

const STORY = trip('story');

function Metro({ app }: { app: Rapido }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="rd-scroll">
      <div className="rd-title">
        <TabBack app={app} />
        <h2 tabIndex={-1}>{METRO.title}</h2>
        <p>{STORY.blurb}</p>
        <Rows rows={(STORY.receipt ?? []).map((r) => (r.value === String(STOPS.length) ? { ...r, value: String(STATIONS.length) } : r))} />
      </div>
      <ol className="rd-metro">
        {STATIONS.map((s, i) => {
          const line = lineOf(s);
          const change = CHANGES[s.id];
          // the rail below a station already runs in the next line's colour
          const after = STATIONS[i + 1];
          const next = !after ? null : LINES[lineOf(after)].from === after.id ? line : lineOf(after);
          const on = open === s.id;
          // the school and the result are one entry in the career files: the photo stays with the school, the story goes to the result
          const tell = !on || s.id === 'st-dominics' ? null : stopStory(s.id === 'class-12' ? 'st-dominics' : s.id);
          const photo = on && s.id !== 'class-12' ? stopPhoto(s.id) : null;
          return (
            <li key={s.id} className={`${line} next-${next} ${s.type} ${change ? 'change' : ''}`}>
              {(i === 0 || (i > 0 && lineOf(STATIONS[i - 1]) !== line)) && <em className="rd-linename">{LINES[line].name}</em>}
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : s.id)}>
                <b>{s.name}</b>
                <small>{when(s)}</small>
              </button>
              {change && (
                <p className="rd-change">
                  <Sign name="swap" size={14} w={2} /> {change}
                </p>
              )}
              {on && (
                <div className="rd-station">
                  {photo && <Shot photo={photo} className="rd-photo" />}
                  <p>
                    <b>{s.id === 'class-12' ? s.name : STOP_TITLE[s.id]}.</b> {s.id === 'class-12' ? '' : s.id === 'st-dominics' ? METRO.school : STOP_LINE[s.id]}
                  </p>
                  {tell?.body && <p>{tell.body}</p>}
                  {tell && tell.points.length > 0 && <Points items={tell.points} />}
                  {s.trip !== 'story' && (
                    <button type="button" className="rd-line" onClick={() => app.go({ s: 'choose', id: s.trip as PlaceId })}>
                      {METRO.ride}
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Safety({ app }: { app: Rapido }) {
  return (
    <>
      <Bar title={SAFETY.title} app={app} />
      <div className="rd-scroll rd-pad">
        <p className="rd-lede">{SAFETY.line}</p>
        <h3 className="rd-h3">{SAFETY.contacts}</h3>
        {RECOMMENDATIONS.map((m) => (
          <figure key={m.from} className="rd-ref">
            <figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.face} alt="" width={44} height={44} loading="lazy" />
              <span>
                <b>{m.from}</b>
                <small>{m.who}</small>
              </span>
              <small>{m.when}</small>
            </figcaption>
            <blockquote>{m.text}</blockquote>
          </figure>
        ))}
        <p className="rd-note">{INBOX_SOURCE}</p>
        <div className="rd-insured">
          <Sign name="shield" size={30} />
          <span>
            <b>{SAFETY.insured.title}</b>
            <small>{SAFETY.insured.line}</small>
          </span>
        </div>
      </div>
    </>
  );
}

function Meet({ app }: { app: Rapido }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {}
  };
  return (
    <div className="rd-scroll">
      <div className="rd-title">
        <TabBack app={app} />
        <h2 tabIndex={-1}>{MEET.title}</h2>
        <p>{RESERVE.line}</p>
      </div>
      <div className="rd-body rd-stack">
        <a className="rd-book" href={mailto(MEET.subject)}>
          {RESERVE.email}
        </a>
        <button type="button" className="rd-line" onClick={copy} aria-live="polite">
          <Sign name={copied ? 'check' : 'copy'} size={18} />
          {copied ? RESERVE.copied : MEET.copy}
        </button>
        <h3>{RESERVE.quickTitle}</h3>
        <div className="rd-quick">
          {RESERVE.quick.map((q) => (
            <a key={q} href={mailto(q)}>
              {q}
            </a>
          ))}
        </div>
        <a className="rd-line" href={RESERVE.meet.url} target="_blank" rel="noreferrer">
          <Sign name="calendar" size={18} />
          {RESERVE.meet.button}
        </a>
        <a className="rd-line" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
          <Sign name="chat" size={18} />
          {RESERVE.linkedin}
        </a>
        {PROFILE.resume && (
          <a className="rd-line" href={PROFILE.resume} download>
            <Sign name="doc" size={18} />
            {RESERVE.resume}
          </a>
        )}
      </div>
    </div>
  );
}

function Captaincy({ app }: { app: Rapido }) {
  const open = (id: string) => app.go({ s: 'choose', id: id as PlaceId });
  return (
    <div className="rd-scroll">
      <div className="rd-title me">
        <TabBack app={app} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PORTRAIT.src} alt="" width={72} height={72} />
        <div>
          <h2 tabIndex={-1}>{ACCOUNT.name}</h2>
          <p>{ACCOUNT.status}</p>
        </div>
      </div>
      <div className="rd-body">
        <p className="rd-lede">{ABOUT.lede}</p>
        {ABOUT.intro.map((p) => (
          <p key={p} className="rd-para">
            {p}
          </p>
        ))}
        {ABOUT.facets.map((f) => (
          <section key={f.id} className="rd-facet">
            <button type="button" onClick={() => open(f.trip)}>
              <small>{f.label}</small>
              <b>{f.title}</b>
              <span>{f.text}</span>
            </button>
            <ul className="rd-reels" aria-label={`${f.label}, in pictures`} tabIndex={0}>
              {f.reels.map((r) => {
                const s = r.stop ? stop(r.stop) : null;
                const title = r.title ?? ((r.stop && stopStory(r.stop).title) || s?.name) ?? '';
                const p = r.photo ? { src: r.photo, alt: title, caption: title } : r.stop ? stopPhoto(r.stop) : null;
                return p ? (
                  <li key={r.id ?? r.stop}>
                    <Shot photo={p} />
                    <b>{title}</b>
                    <small>{r.year ?? s?.when.slice(0, 4)}</small>
                  </li>
                ) : null;
              })}
            </ul>
          </section>
        ))}
        <h3>{PROFILE_TAB.sides}</h3>
        {PERSONAS.map((p) => (
          <button key={p.id} type="button" className="rd-row" onClick={() => open(p.lead)}>
            <Pict name={p.icon} size={40} />
            <span>
              <b>{p.label}</b>
              <small>{p.proof}</small>
            </span>
            <Sign name="chev" size={16} w={2} />
          </button>
        ))}
        <h3>{PROFILE_TAB.experience}</h3>
        {EXPERIENCE.map((j) => {
          const body = (
            <>
              {j.trip ? <Mark id={j.trip} size={40} /> : <Pict name={j.icon} size={40} />}
              <span>
                <b>{j.company}</b>
                <small>{j.what}</small>
                {j.roles.map((r) => (
                  <span key={r.title}>
                    {r.title} <i>{r.when}</i>
                  </span>
                ))}
                {j.result && <em className="rd-badge g">{j.result}</em>}
              </span>
            </>
          );
          const to = j.trip;
          return to ? (
            <button key={j.company} type="button" className="rd-job" onClick={() => open(to)}>
              {body}
            </button>
          ) : (
            <div key={j.company} className="rd-job">
              {body}
            </div>
          );
        })}
        <h3>{PROFILE_TAB.cases}</h3>
        {CASE_BOARD.map((c) => {
          const id = c.id as PlaceId;
          return (
            <button key={c.id} type="button" className="rd-row" onClick={() => app.go({ s: 'arrived', id, v: vehiclesFor(id).at(-1)!.id })}>
              <Mark id={c.id} size={40} />
              <span>
                <b>{c.name ?? trip(c.id).name}</b>
                <small>{c.when}</small>
                <small>{c.line}</small>
              </span>
              <Sign name="chev" size={16} w={2} />
            </button>
          );
        })}
        <h3>{PROFILE_TAB.more}</h3>
        <button type="button" className="rd-row" onClick={() => open(ACCOUNT.dance.trip)}>
          <Pict name="music" size={40} />
          <span>
            <b>{ACCOUNT.dance.title}</b>
            <small>{ACCOUNT.dance.line}</small>
          </span>
          <Sign name="chev" size={16} w={2} />
        </button>
        {LOST_READY && (
          <div className="rd-facet">
            <b>{ACCOUNT.lost.title}</b>
            {LOST_PARTS.map((p) => (
              <span key={p.heading}>
                <small>{p.heading}</small> {p.text}
              </span>
            ))}
          </div>
        )}
        <button type="button" className="rd-row" onClick={() => app.go({ s: 'safety' })}>
          <i className="rd-rowi">
            <Sign name="shield" size={22} />
          </i>
          <span>
            <b>{SAFETY.open}</b>
            <small>{INBOX_SOURCE}</small>
          </span>
          <Sign name="chev" size={16} w={2} />
        </button>
        <button type="button" className="rd-row" onClick={askMini}>
          <i className="rd-rowi">
            <Sign name="chat" size={22} />
          </i>
          <span>
            <b>{ACCOUNT.miniRam.title}</b>
            <small>{ACCOUNT.miniRam.line}</small>
          </span>
          <Sign name="chev" size={16} w={2} />
        </button>
        <Link className="rd-row" href="/" prefetch={false}>
          <i className="rd-rowi">
            <Sign name="out" size={22} />
          </i>
          <span>
            <b>{ACCOUNT.mainSite.title}</b>
            <small>{ACCOUNT.mainSite.line}</small>
          </span>
          <Sign name="chev" size={16} w={2} />
        </Link>
        <div className="rd-two top">
          <Share label={ACCOUNT.share.title} />
          <button
            type="button"
            className="rd-line"
            onClick={() => {
              app.setGuide(0);
              app.go({ s: 'home' });
            }}
          >
            <Sign name="again" size={18} />
            {GUIDE.again}
          </button>
        </div>
      </div>
    </div>
  );
}

/** The launch screen is gone by now: see .rd-launch in rapido.css. */
const LAUNCH_MS = 1900;

/** The tutorial's cards: steps on Home, then one card for each moment of a ride. */
function Guide({ app, step, coach, name }: { app: Rapido; step: number | null; coach: keyof typeof GUIDE.ride | null; name: string }) {
  if (coach) {
    const c = GUIDE.ride[coach];
    return (
      <section key={coach} className={`rd-guide coach at-${coach}`} role="status" aria-label={GUIDE.title}>
        <small>{GUIDE.kicker}</small>
        <b>{c.title}</b>
        <p>{fill(c.text, name)}</p>
        <button type="button" onClick={() => app.setGuide(null)}>
          {GUIDE.end}
        </button>
      </section>
    );
  }
  if (step === null) return null;
  const x = GUIDE.steps[step];
  const last = step === GUIDE.steps.length - 1;
  return (
    <section className={`rd-guide at-${x.at}`} role="dialog" aria-label={GUIDE.title}>
      <p className="rd-guide-n">
        <span className="sr">
          Step {step + 1} of {GUIDE.steps.length}
        </span>
        {GUIDE.steps.map((s, i) => (
          <i key={s.at} className={i === step ? 'on' : i < step ? 'seen' : ''} aria-hidden="true" />
        ))}
      </p>
      <div aria-live="polite">
        <b>{x.title}</b>
        <p>{x.text}</p>
      </div>
      <div className="rd-guide-acts">
        <button type="button" onClick={() => app.setGuide(null)}>
          {GUIDE.skip}
        </button>
        <button type="button" className="go" onClick={() => app.setGuide(last ? null : step + 1)}>
          {last ? GUIDE.done : GUIDE.next}
        </button>
      </div>
    </section>
  );
}

export default function Phone({ app, reduced }: { app: Rapido; reduced: boolean }) {
  const { screen: at, moved } = app;
  const root = useRef<HTMLDivElement>(null);
  const key = 'id' in at ? `${at.s === 'arrived' ? `${at.id}/${at.v}` : `ride:${at.id}`}` : at.s;
  const moment = `${key}:${at.s}:${at.s === 'finding' ? app.rideNo : ''}`;
  // the keyboard and a screen reader follow each move; opening the page takes nothing
  useEffect(() => {
    if (!moved.current || at.s === 'search') return;
    const id = requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.rd-screen h2')?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [moment, moved, at.s]);
  // the tutorial waits for the launch screen to clear
  const [live, setLive] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setLive(true), reduced ? 0 : LAUNCH_MS);
    return () => window.clearTimeout(id);
  }, [reduced]);
  const teach = live && app.guide !== null;
  const step = teach && at.s === 'home' ? app.guide : null;
  const coach = teach && 'id' in at ? at.s : null;
  const target = step === null ? undefined : GUIDE.steps[step].at;
  useEffect(() => {
    if (!target || target === 'tabs') return;
    // only the phone's own list moves, never the page. Sizes are divided by the scale the phone is drawn at
    const sc = root.current?.querySelector<HTMLElement>('.rd-scroll');
    const el = sc?.querySelector<HTMLElement>(`[data-guide-at="${target}"]`);
    if (!sc || !el) return;
    const a = sc.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    const scale = a.height / sc.offsetHeight || 1;
    const top = target === 'explore' ? sc.scrollTop + (b.top - a.top) / scale - (sc.clientHeight - b.height / scale) / 2 : 0;
    sc.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
  }, [target, reduced]);
  // the dot on Travel goes once the tab has been opened, and is back on the next visit
  const [travelled, setTravelled] = useState(false);
  if (at.s === 'metro' && !travelled) setTravelled(true);
  const body = (): ReactNode => {
    if ('id' in at) return at.s === 'arrived' ? <Arrived at={at} app={app} /> : <RideFlow at={at} app={app} reduced={reduced} />;
    if (at.s === 'search') return <Search at={at} app={app} />;
    if (at.s === 'services') return <Services app={app} />;
    if (at.s === 'metro') return <Metro app={app} />;
    if (at.s === 'safety') return <Safety app={app} />;
    if (at.s === 'meet') return <Meet app={app} />;
    if (at.s === 'profile') return <Captaincy app={app} />;
    return <Home app={app} reduced={reduced} />;
  };
  const tab = TABS.some((t) => t.id === at.s);
  return (
    <div className="rd-app" ref={root} data-guide={target} data-coach={coach ?? undefined}>
      <div className={`rd-screen ${tab ? 'is-tab' : 'is-push'}`} key={key}>
        {body()}
      </div>
      {tab && (
        <nav className="rd-tabs" aria-label="App">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={at.s === t.id ? 'on' : ''} aria-current={at.s === t.id ? 'page' : undefined} onClick={() => app.go({ s: t.id as TabId })}>
              <Sign name={t.id === 'home' ? (at.s === 'home' ? 'home' : 'home2') : t.id === 'metro' ? 'travel' : t.id === 'meet' ? 'calendar' : t.id} size={24} w={1.6} />
              {t.name}
              {t.id === 'metro' && !travelled && (
                <i className="rd-unread">
                  <span className="sr">, {METRO.unread}</span>
                </i>
              )}
            </button>
          ))}
        </nav>
      )}
      <Guide app={app} step={step} coach={coach} name={'id' in at ? trip(at.id).name : ''} />
    </div>
  );
}

