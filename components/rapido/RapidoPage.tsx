'use client';

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { LAUNCH, STAGE, TRIBUTE } from '@/lib/rapido';
import Phone from './Phone';
import Stage from './Stage';
import { VehicleIcon } from './icons';
import { useRapido } from './useRapido';

/** The page is drawn on a 1440 × 900 canvas and scaled to the window, as /uber is. Below this size the app is the page. */
const CANVAS = { w: 1440, h: 900 };
const DESK = '(min-width: 1024px) and (min-height: 560px)';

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

export default function RapidoPage({ fonts, children }: { fonts: string; children?: ReactNode }) {
  const desk = useMedia(DESK, true);
  const reduced = useMedia('(prefers-reduced-motion: reduce)', false);
  const app = useRapido(reduced);
  /** While the tutorial is on Home, the panel beside the phone steps back: one thing to look at. */
  const hush = app.guide !== null && app.screen.s === 'home';
  const canvas = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fit = () => canvas.current?.style.setProperty('--fit', Math.min(1.3, window.innerWidth / CANVAS.w, window.innerHeight / CANVAS.h).toFixed(4));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  return (
    // `ub` lends the shared parts (the corridor, the street map, the calendar) their styles; `rd` is this page's own look
    <div className={`ub rd ${fonts}`} data-theme="light">
      <div className="rd-launch" aria-hidden="true">
        <b>{LAUNCH.mark}</b>
        <span>
          <VehicleIcon name="bike" size={76} />
        </span>
        <p>{LAUNCH.line}</p>
      </div>
      <main className="rd-canvas" ref={canvas}>
        <div className="rd-phone">
          <div className="rd-glass">
            <Phone app={app} reduced={reduced} />
          </div>
        </div>
        {desk && (
          <div className={`rd-side ${hush ? 'hush' : ''}`} inert={hush}>
            <Stage app={app} reduced={reduced} />
            <p className="rd-foot">
              {/* the booking calendar is the one thing on this side that is pressed */}
              <span>{app.screen.s === 'parcel' ? '' : STAGE.hint}</span>
              <small>{TRIBUTE}</small>
            </p>
          </div>
        )}
      </main>
      {children}
    </div>
  );
}
