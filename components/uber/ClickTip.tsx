'use client';

import { useEffect, useRef } from 'react';

/** Moves the pill to the pointer, in the phone's own pixels, or hides it. */
function place(el: HTMLElement, host: HTMLElement, e: PointerEvent | null) {
  const hit = e && e.pointerType === 'mouse' && (e.target as Element | null)?.closest?.('.rp-tile');
  if (!e || !hit) {
    el.dataset.on = 'false';
    return;
  }
  const box = host.getBoundingClientRect();
  const scale = box.width / host.offsetWidth || 1;
  const x = (e.clientX - box.left) / scale;
  const y = (e.clientY - box.top) / scale;
  // keep the pill inside the phone: it flips below the pointer near the top edge
  const left = Math.max(34, Math.min(host.offsetWidth - 34, x));
  el.style.transform = `translate(${left}px, ${y < 48 ? y + 22 : y - 38}px) translateX(-50%)`;
  el.dataset.on = 'true';
}

/** A small "Click" pill that follows the mouse over the company and institute icons on the phone's Home. Mouse only. */
export default function ClickTip() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    const move = (e: PointerEvent) => place(el, host, e);
    const off = () => place(el, host, null);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerdown', off);
    host.addEventListener('pointerleave', off);
    return () => {
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerdown', off);
      host.removeEventListener('pointerleave', off);
    };
  }, []);
  return (
    <span className="ub-click" ref={ref} data-on="false" aria-hidden="true">
      Click
    </span>
  );
}
