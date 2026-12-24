'use client';

import { REROUTES, STOPS, monthLabel, type Stop, type StopId } from '@/lib/career';
import { ABOUT, RECOMMENDATIONS, trip } from '@/lib/uber';
import { PORTRAIT, tripPhotos } from '@/lib/uber-photos';
import { LINES, SAFETY, STAGE, VEHICLES, lineOf, type LineId, type PlaceId } from '@/lib/rapido';
import Corridor from '@/components/uber/Corridor';
import Mark from '@/components/uber/Mark';
import MeetPicker from '@/components/uber/MeetPicker';
import Skills from '@/components/uber/Skills';
import { VehicleIcon } from './icons';
import type { Rapido } from './useRapido';

/*
 * The panel beside the phone. It mirrors what the phone is doing and holds nothing to press (Ram's rule for /uber),
 * with his one exception: his booking calendar, on Parcel.
 */

/* ------------------------------------------------------------------ the metro map */

const COLS = 6;
const W = 900;
const GAP = { x: 146, y: 162 };
const PAD = { x: 85, y: 34 };
const RADIUS = 34;
/** Stations run left to right, then back: the line turns at the end of every row, and both changes fall on a turn. */
const spot = (i: number) => {
  const row = Math.floor(i / COLS);
  const col = i % COLS;
  return { x: PAD.x + (row % 2 ? COLS - 1 - col : col) * GAP.x, y: PAD.y + row * GAP.y, row };
};
const H = PAD.y + 3 * GAP.y + 74;

/** The track between two neighbouring stations: straight along a row, or a rounded bend down to the next one. */
function track(from: number, to: number): string {
  let d = `M${spot(from).x} ${spot(from).y}`;
  for (let i = from + 1; i <= to; i++) {
    const a = spot(i - 1);
    const b = spot(i);
    if (a.row === b.row) d += `H${b.x}`;
    else {
      const out = a.row % 2 ? -1 : 1;
      const edge = a.x + out * 77;
      d += `H${edge - out * RADIUS}Q${edge} ${a.y} ${edge} ${a.y + RADIUS}V${b.y - RADIUS}Q${edge} ${b.y} ${edge - out * RADIUS} ${b.y}H${b.x}`;
    }
  }
  return d;
}
/** The two places where the career changed lines: the turns the career file names. */
const CHANGES = new Map(REROUTES.map((r) => [r.before, r.text]));
const index = (id: StopId) => STOPS.findIndex((s) => s.id === id);
const date = (s: Stop) => (s.type === 'you' ? 'Today' : s.monthAssumed ? s.when.slice(0, 4) : monthLabel(s.when, true));

function MetroMap({ hot }: { hot: PlaceId | null }) {
  // a place with no station of its own (a project inside another place) lights the station its ride ends at
  const lit = hot ? STOPS.filter((s) => s.trip === hot).map((s) => s.id) : [];
  const on = new Set<StopId>(hot ? (lit.length ? lit : [trip(hot).to]) : []);
  return (
    <div className={`rd-map ${hot ? 'pointing' : ''}`} style={{ width: W, height: H }} role="img" aria-label={`Ram’s career as a metro map, from Mathura to today, with ${STOPS.length} stations. Two changes: ${[...CHANGES.values()].join(', then ')}. The Travel tab in the phone lists every station.`}>
      <svg width={W} height={H} aria-hidden="true">
        {(Object.keys(LINES) as LineId[]).map((id) => (
          <path key={id} className={`tk ${id}`} d={track(index(LINES[id].from), index(LINES[id].to))} pathLength={1} />
        ))}
      </svg>
      {STOPS.map((s, i) => {
        const p = spot(i);
        return (
          <span key={s.id} className={`st ${lineOf(s)} ${s.type} ${CHANGES.has(s.id) ? 'change' : ''} ${on.has(s.id) ? 'on' : ''}`} style={{ left: p.x, top: p.y }} aria-hidden="true">
            <i>{s.type === 'place' && <Mark id={s.trip} size={28} />}</i>
            <b>{s.name}</b>
            <small>{date(s)}</small>
          </span>
        );
      })}
    </div>
  );
}

function Legend() {
  return (
    <ul className="rd-legend" aria-hidden="true">
      {(Object.keys(LINES) as LineId[]).map((id) => (
        <li key={id} className={id}>
          {LINES[id].name}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ the panel */

export default function Stage({ app, reduced }: { app: Rapido; reduced: boolean }) {
  const at = app.screen;
  const pin = at.s === 'captain';

  if (at.s === 'riding' || pin) {
    return (
      <div className="rd-wall">
        <Corridor trip={trip(at.id)} drive={app.drive} skip={app.skip} waiting={pin} near arrived={false} reducedMotion={reduced} onDone={() => {}} />
      </div>
    );
  }

  if (at.s === 'arrived') {
    const t = trip(at.id);
    const photos = tripPhotos(at.id).slice(0, 3);
    return (
      <div className="rd-ticket" key={at.id}>
        <div className="rd-ticket-head">
          <Mark id={at.id} size={72} />
          <div>
            <p>{t.name}</p>
            <small>{t.pickup}</small>
          </div>
          <VehicleIcon name={at.v} size={84} />
        </div>
        {t.result && (
          <div className="rd-ticket-num">
            <strong>{t.result.value}</strong>
            <span>{t.result.sub}</span>
          </div>
        )}
        {photos.length ? (
          <div className={`rd-shots n${photos.length}`}>
            {photos.map((p) => (
              <figure key={p.src} className={p.contain ? 'contain' : ''}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={p.alt} />
              </figure>
            ))}
          </div>
        ) : (
          <div className="rd-shots owed">
            <p>Photo yet to be uploaded</p>
          </div>
        )}
        <p className="rd-ticket-foot">
          {VEHICLES.find((v) => v.id === at.v)!.name} ride. {VEHICLES.find((v) => v.id === at.v)!.line}, in the phone.
        </p>
      </div>
    );
  }

  if (at.s === 'services') {
    return (
      <div className="rd-skillwall">
        <Skills reducedMotion={reduced} />
      </div>
    );
  }

  if (at.s === 'parcel') {
    return (
      <div className="rd-meet">
        <MeetPicker />
      </div>
    );
  }

  if (at.s === 'safety') {
    return (
      <div className="rd-vouch">
        <h1>{SAFETY.contacts}</h1>
        <div>
          {RECOMMENDATIONS.map((m) => (
            <figure key={m.from}>
              <blockquote>{m.text}</blockquote>
              <figcaption>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.face} alt="" width={64} height={64} />
                <span>
                  <b>{m.from}</b>
                  <small>{m.who}</small>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    );
  }

  if (at.s === 'profile') {
    return (
      <div className="rd-me">
        <div>
          <h1>{ABOUT.hello}</h1>
          <ul>
            {ABOUT.facets.map((f) => (
              <li key={f.id}>
                <b>{f.title}</b>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PORTRAIT.src} alt={PORTRAIT.alt} />
      </div>
    );
  }

  const target = 'id' in at ? at.id : app.hot;
  return (
    <div className="rd-front">
      <div className="rd-front-copy">
        <h1>
          {STAGE.headline.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </h1>
        <div>
          <p>{STAGE.line}</p>
          <Legend />
        </div>
      </div>
      <MetroMap hot={target} />
    </div>
  );
}
