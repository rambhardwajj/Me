'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PLACES, RIDE, vehiclesFor, type PlaceId, type Vehicle } from '@/lib/rapido';

export type TabId = 'home' | 'meet' | 'metro' | 'profile';
export type Screen =
  | { s: TabId | 'safety' | 'services' }
  /** `v`: a vehicle picked before the place, carried into the choice of ride. */
  | { s: 'search'; v?: Vehicle }
  | { s: 'choose'; id: PlaceId; v?: Vehicle }
  | { s: 'pickup'; id: PlaceId; v: Vehicle }
  | { s: 'finding'; id: PlaceId; v: Vehicle }
  | { s: 'captain'; id: PlaceId; v: Vehicle }
  | { s: 'riding'; id: PlaceId; v: Vehicle }
  | { s: 'arrived'; id: PlaceId; v: Vehicle };

const PAGES = ['metro', 'safety', 'profile', 'meet', 'search', 'services'] as const;
/** A ride that has been booked and has not arrived. */
export const booked = (x: Screen): x is Extract<Screen, { s: 'pickup' | 'finding' | 'captain' | 'riding' }> => x.s === 'pickup' || x.s === 'finding' || x.s === 'captain' || x.s === 'riding';

/** The name of a moment, after the # in the address. A ride in progress has none of its own: Back returns to where it was asked for. */
function keyOf(x: Screen): string | null {
  if (x.s === 'home') return '';
  if (x.s === 'choose') return x.id;
  if (x.s === 'arrived') return `${x.id}/${x.v}`;
  if (booked(x)) return null;
  return x.s;
}
/** #ciena opens the choice of ride to Ciena, #ciena/cab its full case study. Anything unknown is Home. */
function read(hash: string): Screen {
  const [a, b] = decodeURIComponent(hash.replace(/^#/, '')).split('/');
  // the tab was called Parcel at first, and links to #parcel are out there
  const page = PAGES.find((p) => p === (a === 'parcel' ? 'meet' : a));
  if (page) return { s: page };
  const id = PLACES.find((p) => p === a);
  if (!id) return { s: 'home' };
  const v = vehiclesFor(id).find((x) => x.id === b);
  return v ? { s: 'arrived', id, v: v.id } : { s: 'choose', id };
}

/** Where the visitor is. The phone changes it; the panel beside it only follows. */
export function useRapido(reduced: boolean) {
  const [screen, setScreen] = useState<Screen>({ s: 'home' });
  /** The search for a captain: false while looking, true for the moment one is found. */
  const [found, setFound] = useState(false);
  /** The visitor is choosing a longer read: the search waits. */
  const [hold, setHold] = useState(false);
  /** Names each ride, so the same one can be taken twice. */
  const [rideNo, setRideNo] = useState(0);
  const [skip, setSkip] = useState<string | null>(null);
  /** The place being pointed at in the phone, lit on the map beside it. */
  const [hot, setHot] = useState<PlaceId | null>(null);
  const moved = useRef(false);
  /** The tutorial's step on Home, or null once it is skipped or finished. Kept nowhere, so every reload plays it again. */
  const [guide, setGuide] = useState<number | null>(0);

  /** Where a page opened over another (search, safety, the services list) goes back to. */
  const under = useRef<Screen>({ s: 'home' });
  const go = useCallback((next: Screen) => {
    moved.current = true;
    setHot(null);
    setScreen((was) => {
      if (was.s === 'home' || was.s === 'meet' || was.s === 'metro' || was.s === 'profile' || was.s === 'choose' || was.s === 'captain' || was.s === 'riding') under.current = was;
      return next;
    });
    const key = keyOf(next);
    const now = window.location.hash.replace(/^#/, '');
    // back on a ride from Safety: the address names the ride's place again
    if (key === null && 'id' in next && now !== next.id) return window.history.pushState(null, '', `${window.location.pathname}${window.location.search}#${next.id}`);
    if (key === null) return;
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

  /** Book: the pickup point is checked first. */
  const book = (id: PlaceId, v: Vehicle) => {
    // the first step of the tutorial is "tap a place", and that is now done
    setGuide((g) => (g === null ? null : Math.max(g, 1)));
    go({ s: 'pickup', id, v });
  };
  /** Start (or restart, with another vehicle) the search for a captain. */
  const search = (id: PlaceId, v: Vehicle) => {
    setFound(false);
    setHold(false);
    setRideNo((n) => n + 1);
    go({ s: 'finding', id, v });
  };
  const finding = screen.s === 'finding';
  const fid = finding ? screen.id : null;
  const fv = finding ? screen.v : null;
  const searchMs = reduced ? 300 : RIDE.searching.ms;
  useEffect(() => {
    if (!fid || !fv || hold) return;
    const a = window.setTimeout(() => setFound(true), searchMs);
    const b = window.setTimeout(() => go({ s: 'captain', id: fid, v: fv }), searchMs + (reduced ? 0 : 400));
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [fid, fv, rideNo, hold, searchMs, reduced, go]);
  const skipSearch = () => screen.s === 'finding' && go({ ...screen, s: 'captain' });

  const drive = screen.s === 'riding' ? `${screen.id}:${rideNo}` : null;
  const sharePin = () => screen.s === 'captain' && go({ ...screen, s: 'riding' });
  const arrive = () => booked(screen) && go({ ...screen, s: 'arrived' });
  const skipRide = () => (drive ? setSkip(drive) : arrive());
  const back = () => {
    if (screen.s === 'search' || screen.s === 'services' || screen.s === 'safety') return go(under.current);
    // a ride goes back one step at a time: on the road, the captain at the pickup, the pickup point, the choice of ride
    if (screen.s === 'riding') {
      setRideNo((n) => n + 1); // sharing the PIN again starts the ride afresh
      return go({ ...screen, s: 'captain' });
    }
    if (screen.s === 'captain' || screen.s === 'finding') return go({ ...screen, s: 'pickup' });
    if (screen.s === 'pickup') return go({ s: 'choose', id: screen.id, v: screen.v });
    if (screen.s === 'arrived') return go({ s: 'choose', id: screen.id });
    go({ s: 'home' });
  };

  return { screen, go, book, search, found, hold, setHold, rideNo, searchMs, skipSearch, drive, skip, sharePin, arrive, skipRide, back, hot, setHot, moved, guide, setGuide };
}
export type Rapido = ReturnType<typeof useRapido>;
