'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PLACES, RIDE, vehiclesFor, type PlaceId, type Vehicle } from '@/lib/rapido';

export type TabId = 'home' | 'metro' | 'safety' | 'profile';
export type Screen =
  | { s: TabId | 'parcel' | 'search' }
  | { s: 'choose'; id: PlaceId }
  | { s: 'finding'; id: PlaceId; v: Vehicle }
  | { s: 'riding'; id: PlaceId; v: Vehicle }
  | { s: 'arrived'; id: PlaceId; v: Vehicle };

const PAGES = ['metro', 'safety', 'profile', 'parcel', 'search'] as const;

/** The name of a moment, after the # in the address. A ride in progress has none of its own: Back returns to where it was asked for. */
function keyOf(x: Screen): string | null {
  if (x.s === 'home') return '';
  if (x.s === 'choose') return x.id;
  if (x.s === 'arrived') return `${x.id}/${x.v}`;
  if (x.s === 'finding' || x.s === 'riding') return null;
  return x.s;
}
/** #ciena opens the choice of ride to Ciena, #ciena/cab its full case study. Anything unknown is Home. */
function read(hash: string): Screen {
  const [a, b] = decodeURIComponent(hash.replace(/^#/, '')).split('/');
  const page = PAGES.find((p) => p === a);
  if (page) return { s: page };
  const id = PLACES.find((p) => p === a);
  if (!id) return { s: 'home' };
  const v = vehiclesFor(id).find((x) => x.id === b);
  return v ? { s: 'arrived', id, v: v.id } : { s: 'choose', id };
}

/** Where the visitor is. The phone changes it; the panel beside it only follows. */
export function useRapido(reduced: boolean) {
  const [screen, setScreen] = useState<Screen>({ s: 'home' });
  /** Which moment of the request is on: 0 looking, 1 found, 2 waiting for the PIN. */
  const [step, setStep] = useState(0);
  /** Names each ride, so the same one can be taken twice. */
  const [rideNo, setRideNo] = useState(0);
  const [skip, setSkip] = useState<string | null>(null);
  /** The place being pointed at in the phone, lit on the map beside it. */
  const [hot, setHot] = useState<PlaceId | null>(null);
  const moved = useRef(false);
  /** The tutorial's step on Home, or null once it is skipped or finished. Kept nowhere, so every reload plays it again. */
  const [guide, setGuide] = useState<number | null>(0);

  const go = useCallback((next: Screen) => {
    moved.current = true;
    setHot(null);
    setScreen(next);
    const key = keyOf(next);
    if (key === null) return;
    const now = window.location.hash.replace(/^#/, '');
    if (key !== now) window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${key ? `#${key}` : ''}`);
  }, []);

  useEffect(() => {
    const sync = () => {
      moved.current = true;
      setScreen(read(window.location.hash));
    };
    const first = window.location.hash ? requestAnimationFrame(sync) : 0;
    window.addEventListener('popstate', sync);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const book = (id: PlaceId, v: Vehicle) => {
    setStep(0);
    setRideNo((n) => n + 1);
    // the first step is "tap a place", and that is now done
    setGuide((g) => (g === null ? null : Math.max(g, 1)));
    go({ s: 'finding', id, v });
  };
  const finding = screen.s === 'finding';
  useEffect(() => {
    if (!finding) return;
    let sum = 0;
    const ids = RIDE.finding.map((f, i) => {
      sum += reduced ? 150 : f.ms;
      return window.setTimeout(() => setStep(i + 1), sum);
    });
    return () => ids.forEach((t) => window.clearTimeout(t));
  }, [finding, rideNo, reduced]);

  const drive = screen.s === 'riding' ? `${screen.id}:${rideNo}` : null;
  const sharePin = () => screen.s === 'finding' && go({ ...screen, s: 'riding' });
  const arrive = () => (screen.s === 'riding' || screen.s === 'finding') && go({ ...screen, s: 'arrived' });
  const skipRide = () => (drive ? setSkip(drive) : arrive());
  const back = () => {
    if (screen.s === 'finding' || screen.s === 'riding') return go({ s: 'choose', id: screen.id });
    if (screen.s === 'arrived') return go({ s: 'choose', id: screen.id });
    go({ s: 'home' });
  };

  return { screen, go, book, step, drive, skip, sharePin, arrive, skipRide, back, hot, setHot, moved, guide, setGuide };
}
export type Rapido = ReturnType<typeof useRapido>;
