'use client';

import { useSyncExternalStore } from 'react';

/*
 * Whether the tutorial is over. It runs on every visit, reloads included (Ram, 5 Dec 2026: "har reload pe tutorial aana
 * chahiye"), so this lives only as long as the page: nothing is kept in the browser. It ends when the visitor skips it
 * or finishes it, never by itself.
 */
const GUIDE_EVENT = 'uber-guide-change';
let guideSeenHere = false;
export const guideSeen = () => guideSeenHere;
export const setGuideSeen = (seen: boolean) => {
  guideSeenHere = seen;
  window.dispatchEvent(new Event(GUIDE_EVENT));
};
const watchGuide = (notify: () => void) => {
  window.addEventListener(GUIDE_EVENT, notify);
  return () => window.removeEventListener(GUIDE_EVENT, notify);
};
/** True once the tutorial is over (and on the server, where it never shows). */
export const useGuideSeen = () => useSyncExternalStore(watchGuide, guideSeen, () => true);
