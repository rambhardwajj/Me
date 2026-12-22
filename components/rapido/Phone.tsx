'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PROFILE } from '@/lib/data';
import { REROUTES, STOPS, STOP_LINE, STOP_TITLE, monthLabel, type Stop } from '@/lib/career';
import { CASE_DETAIL } from '@/lib/uber-cases';
import { PORTRAIT, tripPhotos } from '@/lib/uber-photos';
import { ABOUT, RECOMMENDATIONS, RESERVE, trip } from '@/lib/uber';
import { HOME, LINES, METRO, PARCEL, PLACES, PROFILE_TAB, PROJECTS, RESULT, RIDE, SAFETY, SERVICES, STUDIES, TABS, TRIBUTE, WORK, lineOf, vehiclesFor, type PlaceId, type Vehicle } from '@/lib/rapido';
import { rideMs } from '@/components/uber/Corridor';
import { Icon } from '@/components/uber/icons';
import Mark from '@/components/uber/Mark';
import StreetMap from '@/components/uber/StreetMap';
import { VehicleIcon } from './icons';
import type { Rapido, Screen, TabId } from './useRapido';

const fill = (s: string, name: string) => s.replace('{name}', name).replace('{v}', name);
const when = (s: Stop) => (s.type === 'you' ? 'Now' : s.monthAssumed ? s.when.slice(0, 4) : monthLabel(s.when, true));

function Row({ id, app, sub }: { id: PlaceId; app: Rapido; sub?: string }) {
  const t = trip(id);
  return (
    <button type="button" className="rd-row" onClick={() => app.go({ s: 'choose', id })} onMouseEnter={() => app.setHot(id)} onMouseLeave={() => app.setHot(null)} onFocus={() => app.setHot(id)} onBlur={() => app.setHot(null)}>
      <Mark id={id} size={44} />
      <span>
        <b>{t.name}</b>
        <small>{sub ?? t.sub}</small>
      </span>
      <Icon name="arrow" size={18} w={2.4} />
    </button>
  );
}

function Tiles({ ids, app }: { ids: PlaceId[]; app: Rapido }) {
  return (
    <div className="rd-tiles">
      {ids.map((id) => (
        <button key={id} type="button" onClick={() => app.go({ s: 'choose', id })} onMouseEnter={() => app.setHot(id)} onMouseLeave={() => app.setHot(null)} onFocus={() => app.setHot(id)} onBlur={() => app.setHot(null)}>
          <Mark id={id} size={48} />
          <span>{trip(id).name.replace(/ (University|College|School|Hacker House)$/, '')}</span>
        </button>
      ))}
    </div>
  );
}

function Bar({ title, app }: { title: string; app: Rapido }) {
  return (
    <header className="rd-bar">
      <button type="button" className="rd-round" onClick={app.back} aria-label="Back">
        <Icon name="back" size={20} w={2.4} />
      </button>
      <h2 tabIndex={-1}>{title}</h2>
    </header>
  );
}

/* ------------------------------------------------------------------ Home */

function Home({ app }: { app: Rapido }) {
  return (
    <div className="rd-scroll">
      <div className="rd-top">
        <div className="rd-hello">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PORTRAIT.src} alt="" width={64} height={64} />
          <div>
            <h2 tabIndex={-1}>{HOME.hello}</h2>
            <p>{HOME.role}</p>
          </div>
        </div>
        <button type="button" className="rd-where" onClick={() => app.go({ s: 'search' })}>
          <Icon name="search" size={22} w={2.6} />
          <span>
            <b>{HOME.where}</b>
            <small>{HOME.whereSub}</small>
          </span>
        </button>
      </div>
      <div className="rd-body">
        <h3>{HOME.recent}</h3>
        <div className="rd-list">
          {WORK.map((id) => (
            <Row key={id} id={id} app={app} sub={RESULT[id]} />
          ))}
        </div>
        <h3>{HOME.services}</h3>
        <div className="rd-services">
          {SERVICES.map((x) => (
            <button key={x.id} type="button" onClick={() => app.go({ s: x.id })}>
              <VehicleIcon name={x.id} size={42} />
              <b>{x.name}</b>
              <small>{x.line}</small>
            </button>
          ))}
        </div>
        <h3>{HOME.projects}</h3>
        <Tiles ids={PROJECTS} app={app} />
        <h3>{HOME.studies}</h3>
        <Tiles ids={STUDIES} app={app} />
        <p className="rd-tribute">{TRIBUTE}</p>
      </div>
    </div>
  );
}

function Search({ app }: { app: Rapido }) {
  const [q, setQ] = useState('');
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => box.current?.focus({ preventScroll: true }), []);
  const k = q.trim().toLowerCase();
  const found = PLACES.filter((id) => !k || `${trip(id).name} ${trip(id).sub} ${trip(id).pickup}`.toLowerCase().includes(k));
  return (
    <>
      <Bar title={RIDE.search.title} app={app} />
      <label className="rd-input">
        <Icon name="search" size={20} w={2.4} />
        <input ref={box} value={q} onChange={(e) => setQ(e.target.value)} placeholder={RIDE.search.placeholder} aria-label={RIDE.search.placeholder} />
      </label>
      <div className="rd-scroll rd-pad">
        <div className="rd-list">
          {found.map((id) => (
            <Row key={id} id={id} app={app} />
          ))}
        </div>
        {!found.length && <p className="rd-none">{RIDE.search.none}</p>}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ the ride */

type RideScreen = Extract<Screen, { id: PlaceId }>;

/** From choosing a ride to the last metre of it: one map, and a sheet over its lower part that changes. */
function RideFlow({ at, app, reduced }: { at: RideScreen; app: Rapido; reduced: boolean }) {
  const t = trip(at.id);
  const options = vehiclesFor(at.id);
  const [pick, setPick] = useState<Vehicle>('bike');
  const chosen = options.find((o) => o.id === pick) ?? options[0];
  const finding = at.s === 'finding';
  const pin = finding && app.step >= RIDE.finding.length;
  const say = RIDE.finding[Math.min(app.step, RIDE.finding.length - 1)];
  const sheet = useRef<HTMLDivElement>(null);
  const [pad, setPad] = useState(380);
  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPad(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="rd-ride">
      <StreetMap
        ride={t}
        from={t.from}
        to={t.to}
        vehicle={'v' in at && at.v !== 'bike' ? 'car' : 'bike'}
        pad={{ top: 50, bottom: pad }}
        movable
        searching={finding && app.step === 0}
        zoomOnCar={pin || at.s === 'riding'}
        drive={app.drive}
        skip={app.skip}
        pace={rideMs(t)}
        onDone={app.arrive}
        reducedMotion={reduced}
      />
      <button type="button" className="rd-round rd-float" onClick={app.back} aria-label={at.s === 'choose' ? 'Back to Home' : 'Cancel the ride'}>
        <Icon name={at.s === 'choose' ? 'back' : 'x'} size={20} w={2.4} />
      </button>
      <div className="rd-sheet" ref={sheet}>
        {at.s === 'choose' && (
          <>
            <p className="rd-to">
              <Mark id={at.id} size={28} />
              <span>{t.name}</span>
            </p>
            <h2 tabIndex={-1}>{RIDE.choose.title}</h2>
            <div className="rd-options" role="radiogroup" aria-label={RIDE.choose.title}>
              {options.map((v) => (
                <label key={v.id} className={pick === v.id ? 'on' : ''}>
                  <input type="radio" name="vehicle" value={v.id} checked={pick === v.id} onChange={() => setPick(v.id)} />
                  <VehicleIcon name={v.id} size={46} />
                  <span>
                    <b>
                      {v.name} <i>{v.time}</i>
                    </b>
                    <small>{v.line}</small>
                  </span>
                  <strong>{RIDE.choose.fare}</strong>
                </label>
              ))}
              {at.id === 'trucost' && (
                <div className="rd-soon">
                  <VehicleIcon name="cab" size={46} />
                  <span>
                    <b>{RIDE.choose.premium.name}</b>
                    <small>{RIDE.choose.premium.line}</small>
                  </span>
                </div>
              )}
            </div>
            <button type="button" className="rd-go" onClick={() => app.book(at.id, chosen.id)}>
              {fill(RIDE.choose.book, chosen.name)}
            </button>
          </>
        )}
        {finding && !pin && (
          <div className="rd-find" aria-live="polite">
            <h2 tabIndex={-1}>{say.title}</h2>
            <p>{say.line}</p>
            <div className={`rd-road ${app.step ? 'found' : ''}`} aria-hidden="true">
              <VehicleIcon name={at.v} size={52} />
            </div>
          </div>
        )}
        {(pin || at.s === 'riding') && 'v' in at && (
          <div className="rd-captain">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PORTRAIT.src} alt="" width={60} height={60} />
            <span>
              <small>{RIDE.captain.role}</small>
              <b>{RIDE.captain.name}</b>
            </span>
            <VehicleIcon name={at.v} size={50} />
          </div>
        )}
        {pin && (
          <>
            <h2 tabIndex={-1}>{RIDE.pin.title}</h2>
            <p className="rd-pin" aria-label={`PIN ${RIDE.pin.value}`}>
              {[...RIDE.pin.value].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </p>
            <p>{RIDE.pin.line}</p>
            <button type="button" className="rd-go" onClick={app.sharePin}>
              {RIDE.pin.button}
            </button>
          </>
        )}
        {at.s === 'riding' && (
          <>
            <h2 tabIndex={-1}>{fill(RIDE.onWay.title, t.name)}</h2>
            <p>{RIDE.onWay.line}</p>
          </>
        )}
        {at.s !== 'choose' && (
          <button type="button" className="rd-text" onClick={app.skipRide}>
            {RIDE.skip}
          </button>
        )}
      </div>
    </div>
  );
}

function Share() {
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
    <button type="button" className="rd-line" onClick={share} aria-live="polite">
      <Icon name={done ? 'check' : 'share'} size={18} w={2.4} />
      {done ? RIDE.tip.copied : RIDE.tip.share}
    </button>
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

/** The end of a ride: what Ram did there, as deep as the vehicle that was booked. */
function Arrived({ at, app }: { at: Extract<Screen, { s: 'arrived' }>; app: Rapido }) {
  const t = trip(at.id);
  const detail = at.v === 'cab' ? CASE_DETAIL[at.id] : undefined;
  const photo = tripPhotos(at.id)[0];
  const options = vehiclesFor(at.id);
  const deeper = options[options.findIndex((o) => o.id === at.v) + 1];
  const next = PLACES[(PLACES.indexOf(at.id) + 1) % PLACES.length];
  return (
    <>
      <Bar title={t.name} app={app} />
      <div className="rd-scroll">
        <div className="rd-arr">
          <p className="rd-reached">
            <Icon name="check" size={18} w={3} />
            {RIDE.arrived}
          </p>
          <small>{t.pickup}</small>
          {t.result && (
            <>
              <strong>{t.result.value}</strong>
              <p>{t.result.sub}</p>
            </>
          )}
        </div>
        <div className="rd-body">
          {at.v !== 'bike' && <p className="rd-lede">{t.blurb}</p>}
          {detail ? (
            <>
              <p className="rd-owned">
                <b>What I owned.</b> {detail.owned}
              </p>
              {t.problem && (
                <>
                  <h3>The problem</h3>
                  <p>{t.problem}</p>
                </>
              )}
              <h3>Results</h3>
              <dl className="rd-receipt">
                {detail.numbers.map((n) => (
                  <div key={n.label}>
                    <dt>
                      {n.label}
                      {n.period ? `, ${n.period}` : ''}
                    </dt>
                    <dd>{n.value}</dd>
                  </div>
                ))}
              </dl>
              {detail.work.map((w) => (
                <section key={w.title}>
                  <h3>{w.title}</h3>
                  <Points items={w.points} />
                </section>
              ))}
              {detail.how && (
                <>
                  <h3>How I worked</h3>
                  <p>{detail.how.join(', ')}.</p>
                </>
              )}
            </>
          ) : (
            <>
              {at.v === 'auto' && t.problem && (
                <>
                  <h3>The problem</h3>
                  <p>{t.problem}</p>
                </>
              )}
              {at.v === 'auto' && t.did && (
                <>
                  <h3>What I did</h3>
                  <Points items={t.did} />
                </>
              )}
              {!!t.receipt?.length && (
                <>
                  <h3>Your receipt</h3>
                  <dl className="rd-receipt">
                    {t.receipt.map((r) => (
                      <div key={r.label}>
                        <dt>{r.label}</dt>
                        <dd>{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}
              {at.v === 'auto' && t.proof && (
                <p className="rd-owned">
                  <b>{t.proof.title}.</b> {t.proof.note}
                </p>
              )}
            </>
          )}
          {at.v !== 'bike' && photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={`rd-photo ${photo.contain ? 'contain' : ''}`} src={photo.src} alt={photo.alt} loading="lazy" />
          )}
          {deeper && (
            <button type="button" className="rd-deeper" onClick={() => app.go({ s: 'arrived', id: at.id, v: deeper.id })}>
              <VehicleIcon name={deeper.id} size={44} />
              <b>{RIDE.deeper[deeper.id as 'auto' | 'cab']}</b>
              <Icon name="arrow" size={18} w={2.4} />
            </button>
          )}
          <h3>{RIDE.tip.title}</h3>
          <p>{RIDE.tip.line}</p>
          <div className="rd-two">
            <Share />
            <button type="button" className="rd-line" onClick={() => app.go({ s: 'parcel' })}>
              <Icon name="clock" size={18} w={2.4} />
              {RIDE.tip.call}
            </button>
          </div>
          <h3>{RIDE.next}</h3>
          <div className="rd-list">
            <Row id={next} app={app} />
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ the tabs */

function Metro({ app }: { app: Rapido }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="rd-scroll">
      <div className="rd-title">
        <h2 tabIndex={-1}>{METRO.title}</h2>
        <p>{METRO.line}</p>
      </div>
      <ol className="rd-metro">
        {STOPS.map((s, i) => {
          const line = lineOf(s);
          const change = METRO.changes[s.id];
          // the rail below a station already runs in the next line's colour
          const next = STOPS[i + 1] ? lineOf(STOPS[i + 1]) : null;
          const on = open === s.id;
          return (
            <li key={s.id} className={`${line} next-${next} ${s.type} ${change ? 'change' : ''}`}>
              {(i === 0 || (i > 0 && lineOf(STOPS[i - 1]) !== line)) && <em className="rd-linename">{LINES[line].name}</em>}
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : s.id)}>
                <b>{s.type === 'you' ? 'You are here' : s.name}</b>
                <small>{when(s)}</small>
              </button>
              {change && (
                <p className="rd-change">
                  <Icon name="swap" size={15} w={2.4} /> {METRO.change}: {change.charAt(0).toLowerCase() + change.slice(1)}
                </p>
              )}
              {on && (
                <div className="rd-station">
                  <p>
                    <b>{STOP_TITLE[s.id]}.</b> {STOP_LINE[s.id]}
                  </p>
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

function Safety() {
  return (
    <div className="rd-scroll">
      <div className="rd-title">
        <h2 tabIndex={-1}>{SAFETY.title}</h2>
        <p>{SAFETY.line}</p>
      </div>
      <div className="rd-body">
        <h3>{SAFETY.contacts}</h3>
        {RECOMMENDATIONS.map((m) => (
          <figure key={m.from} className="rd-ref">
            <figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.face} alt="" width={48} height={48} loading="lazy" />
              <span>
                <b>{m.from}</b>
                <small>{m.who}</small>
              </span>
            </figcaption>
            <blockquote>{m.text}</blockquote>
          </figure>
        ))}
        <p className="rd-note">{SAFETY.source}</p>
        <div className="rd-insured">
          <VehicleIcon name="safety" size={44} />
          <span>
            <b>{SAFETY.insured.title}</b>
            <small>{SAFETY.insured.line}</small>
          </span>
        </div>
      </div>
    </div>
  );
}

function Parcel({ app }: { app: Rapido }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {}
  };
  return (
    <>
      <Bar title={PARCEL.title} app={app} />
      <div className="rd-scroll rd-pad">
        <div className="rd-parcel">
          <VehicleIcon name="parcel" size={84} />
          <p>{PARCEL.line}</p>
        </div>
        <a className="rd-go" href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(PARCEL.subject)}`}>
          {PARCEL.email}
        </a>
        <button type="button" className="rd-text" onClick={copy} aria-live="polite">
          {copied ? PARCEL.copied : PARCEL.copy}
        </button>
        <a className="rd-line" href={RESERVE.meet.url} target="_blank" rel="noreferrer">
          <Icon name="clock" size={18} w={2.4} />
          {PARCEL.meet}
        </a>
        <a className="rd-line" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
          <Icon name="chat" size={18} w={2.4} />
          {PARCEL.linkedin}
        </a>
        {PROFILE.resume && (
          <a className="rd-line" href={PROFILE.resume} download>
            {PARCEL.resume}
          </a>
        )}
      </div>
    </>
  );
}

function Captain({ app }: { app: Rapido }) {
  return (
    <div className="rd-scroll">
      <div className="rd-title me">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PORTRAIT.src} alt="" width={96} height={96} />
        <h2 tabIndex={-1}>{RIDE.captain.name}</h2>
        <p>{PROFILE_TAB.status}</p>
      </div>
      <div className="rd-body">
        {ABOUT.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <button type="button" className="rd-go" onClick={() => app.go({ s: 'parcel' })}>
          {PARCEL.email}
        </button>
        <button type="button" className="rd-line" onClick={() => window.dispatchEvent(new Event('mini-ram:open'))}>
          <Icon name="chat" size={18} w={2.4} />
          {PROFILE_TAB.mini}
        </button>
        <Link className="rd-line" href="/" prefetch={false}>
          <Icon name="out" size={18} w={2.4} />
          {PROFILE_TAB.main}
        </Link>
        <p className="rd-tribute">{TRIBUTE}</p>
      </div>
    </div>
  );
}

export default function Phone({ app, reduced }: { app: Rapido; reduced: boolean }) {
  const { screen: at, moved } = app;
  const root = useRef<HTMLDivElement>(null);
  const key = 'id' in at ? `${at.s === 'arrived' ? `${at.id}/${at.v}` : `ride:${at.id}`}` : at.s;
  const moment = `${key}:${at.s}:${at.s === 'finding' ? app.step : ''}`;
  // the keyboard and a screen reader follow each move; opening the page takes nothing
  useEffect(() => {
    if (!moved.current || at.s === 'search') return;
    root.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [moment, moved, at.s]);
  const body = (): ReactNode => {
    if ('id' in at) return at.s === 'arrived' ? <Arrived at={at} app={app} /> : <RideFlow at={at} app={app} reduced={reduced} />;
    if (at.s === 'search') return <Search app={app} />;
    if (at.s === 'metro') return <Metro app={app} />;
    if (at.s === 'safety') return <Safety />;
    if (at.s === 'parcel') return <Parcel app={app} />;
    if (at.s === 'profile') return <Captain app={app} />;
    return <Home app={app} />;
  };
  const tab = TABS.some((t) => t.id === at.s);
  return (
    <div className="rd-app" ref={root}>
      <div className="rd-screen" key={key}>
        {body()}
      </div>
      {tab && (
        <nav className="rd-tabs" aria-label="App">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={at.s === t.id ? 'on' : ''} aria-current={at.s === t.id ? 'page' : undefined} onClick={() => app.go({ s: t.id as TabId })}>
              <VehicleIcon name={t.id} size={26} />
              {t.name}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

/** The two turns are named once in the career file; this keeps the metro's changes on the same two stations. */
if (process.env.NODE_ENV !== 'production' && REROUTES.some((r) => !METRO.changes[r.before])) console.warn('/rapido: METRO.changes and REROUTES name different stops');
