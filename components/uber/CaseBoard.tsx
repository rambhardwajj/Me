'use client';

import Link from 'next/link';
import { useEffect, useState, type CSSProperties } from 'react';
import { RECOMMENDATIONS, STAGE, trip, type TripId } from '@/lib/uber';
import { CASE_BOARD, WORK_HREF } from '@/lib/uber-cases';
import { tripPhotos } from '@/lib/uber-photos';
import type { Ride } from './useRide';
import { Icon } from './icons';
import Mark from './Mark';

/*
 * The screen before anything is tapped: Ram's work as six sheets of paper, each rolled down from its top edge and
 * taped in place, and under them one note at a time from the people he worked with.
 * A sheet is the same button as its logo in the phone: pressing it opens that place's route there, and the page stays
 * where it is (Ram, 5 Dec 2026; before that each sheet led to the case's own page). Pointing at a sheet lifts its logo
 * in the phone, and pointing at a logo lifts its sheet. The sheets are the one thing beside the phone that is pressed.
 */

/** How each sheet hangs: a small tilt, so the board looks pinned up by hand. */
const TILT = [-1.6, 1.1, -0.7, 1.4, -1.2, 0.8];
/** How long one note stays up, in milliseconds. */
const NOTE_MS = 6500;

export default function CaseBoard({ app }: { app: Ride }) {
  /** Open the place in the phone, exactly as its logo there does: the route sheet, one step of history deep. */
  const open = (id: TripId) => {
    window.history.pushState({ ...window.history.state, rpRoute: true }, '');
    app.openRoute(id);
  };
  const [note, setNote] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held || RECOMMENDATIONS.length < 2) return;
    const id = window.setInterval(() => setNote((n) => (n + 1) % RECOMMENDATIONS.length), NOTE_MS);
    return () => window.clearInterval(id);
  }, [held]);
  const m = RECOMMENDATIONS[note];

  return (
    <div className="ub-board">
      <ul className="ub-sheets" aria-label={STAGE.boardTitle}>
        {CASE_BOARD.map(({ id, when, name }, i) => {
          const t = trip(id);
          const photo = tripPhotos(id)[0];
          return (
            <li key={id} className={app.glow === id ? 'on' : ''} style={{ '--n': i, '--tilt': `${TILT[i % TILT.length]}deg` } as CSSProperties}>
              <button type="button" onClick={() => open(id)} onMouseEnter={() => app.setGlow(id)} onMouseLeave={() => app.setGlow(null)} onFocus={() => app.setGlow(id)} onBlur={() => app.setGlow(null)} aria-label={`${name ?? t.name}, ${when}. Open it in the phone`}>
                <span className="ub-sheet-pic">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo.src} alt="" width={640} height={400} decoding="async" style={photo.band ? { transform: 'scale(1.3)' } : undefined} />
                  ) : (
                    <Mark id={id} size={56} />
                  )}
                </span>
                <span className="ub-sheet-top">
                  <b>{name ?? t.name}</b>
                  <em>{when}</em>
                </span>
                {t.result && (
                  <span className="ub-sheet-num">
                    <b>{t.result.value}</b>
                    <small>{t.result.sub}</small>
                  </span>
                )}
                <i aria-hidden="true">
                  {STAGE.boardOpen}
                  <Icon name="chevRight" size={14} w={2.6} />
                </i>
              </button>
            </li>
          );
        })}
      </ul>

      {m && (
        <div className="ub-note-row">
          <figure key={m.from} className="ub-note" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
            {m.face && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.face} alt="" width={112} height={112} decoding="async" />
            )}
            <div>
              <blockquote>{m.text}</blockquote>
              <figcaption>
                <b>{m.from}</b>
                <span>{m.who}</span>
              </figcaption>
            </div>
          </figure>
          <p className="ub-note-side">
            <span aria-hidden="true">
              {RECOMMENDATIONS.map((x, i) => (
                <i key={x.from} className={i === note ? 'on' : ''} />
              ))}
            </span>
            {STAGE.saidTitle}
            <Link href={WORK_HREF}>
              {STAGE.boardAll}
              <Icon name="chevRight" size={14} w={2.4} />
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
