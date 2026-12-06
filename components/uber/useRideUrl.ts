'use client';

import { useEffect, useRef } from 'react';
import { TRIPS, type TripId } from '@/lib/uber';
import type { HomeTab, Ride, Tab } from './useRide';

/*
 * The address bar follows the phone, and the phone follows the address bar.
 * Each place a visitor can be has a short name after the #: a tab (#shipped, #experience, #about), the idea (#idea),
 * Reserve (#reserve), or a project by its own name (#ciena). So a link to /uber#ciena opens Ciena, "Share" copies a
 * link to what is on screen, and the browser's Back button goes back one step inside the app instead of leaving it.
 *
 * A ride to a place and that place's details share one name: a link to it opens the details, with no ride in between.
 */

const TAB_KEY: Record<Exclude<Tab, 'home'>, string> = { services: 'services', activity: 'experience', account: 'about' };
const KEY_TAB: Record<string, Tab> = { services: 'services', experience: 'activity', about: 'account' };
const HOME_TABS: HomeTab[] = ['shipped', 'journey'];
const isTrip = (x: string): x is TripId => TRIPS.some((t) => t.id === x);

/** The name of the moment on screen. Home, as it opens, has none. */
function keyOf(r: Ride): string {
  if (r.project) return r.project;
  if (r.sheet === 'reserve') return 'reserve';
  const sc = r.screen;
  if (sc.s === 'tab') return sc.tab === 'home' ? (r.homeTab === 'ram' ? '' : r.homeTab) : TAB_KEY[sc.tab];
  if (sc.s === 'idea' || sc.s === 'search' || sc.s === 'inbox') return sc.s;
  return sc.trip;
}

const hashKey = () => decodeURIComponent(window.location.hash.replace(/^#/, ''));

export function useRideUrl(ride: Ride) {
  const key = keyOf(ride);
  const now = useRef({ ride, key });
  /** False until the address the page was opened at has been read: nothing is written to it before then. */
  const ready = useRef(false);
  useEffect(() => {
    now.current = { ride, key };
  });

  // the address bar → the phone: on opening the page, and on Back or Forward
  useEffect(() => {
    const go = (k: string, first: boolean) => {
      const { ride: r, key: at } = now.current;
      if (k === at) return;
      if (k !== 'reserve' && r.sheet) r.closeSheet();
      if (k === '') {
        r.setProject(null);
        r.goTab('home', 'ram');
      } else if (HOME_TABS.includes(k as HomeTab)) {
        r.setProject(null);
        r.goTab('home', k as HomeTab);
      } else if (KEY_TAB[k]) {
        r.setProject(null);
        r.goTab(KEY_TAB[k]);
      } else if (k === 'idea') r.ride('idle-minutes');
      else if (k === 'search' || k === 'inbox') {
        r.setProject(null);
        r.setStack([{ s: 'tab', tab: 'home' }, { s: k }]);
      } else if (k === 'reserve') r.openSheet('reserve');
      else if (k === 'story') r.ride('story');
      else if (isTrip(k) && k !== 'idle-minutes') r.setProject(k);
      else return; // not a name of ours (the page's own #app anchor, say)
      // a link straight to a screen of the app: bring the app into view, as the first screen is the introduction
      if (first && !isTrip(k)) document.getElementById('app')?.scrollIntoView({ block: 'start' });
    };
    const first = requestAnimationFrame(() => {
      go(hashKey(), true);
      ready.current = true;
    });
    const onPop = () => go(hashKey(), false);
    window.addEventListener('popstate', onPop);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  // the phone → the address bar: each new moment is one step of the browser's history
  useEffect(() => {
    if (!ready.current || key === hashKey()) return;
    const url = `${window.location.pathname}${window.location.search}${key ? `#${key}` : ''}`;
    // the route sheet already took a step of history for itself: the moment it leads to takes that step over
    if (window.history.state?.rpRoute) window.history.replaceState(null, '', url);
    else window.history.pushState(null, '', url);
  }, [key]);
}
