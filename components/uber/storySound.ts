'use client';

import { useSyncExternalStore } from 'react';

/** Whether the voice of the ride through Ram's story is on. The phone holds the switch; the corridor beside it listens. */
let on = true;
const subs = new Set<() => void>();
export const setStorySound = (v: boolean) => {
  on = v;
  subs.forEach((f) => f());
};
export function useStorySound(): boolean {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => on,
    () => true,
  );
}
