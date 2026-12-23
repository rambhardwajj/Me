'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { SKILLS } from '@/lib/uber';

/** Where each skill floats, in percent of the panel, and how far it leans: scattered by hand around the portrait, not on a line. */
const SPOT = [
  { x: 14, y: 43, tilt: -6 },
  { x: 34, y: 30, tilt: 4 },
  { x: 58, y: 33, tilt: -3 },
  { x: 81, y: 41, tilt: 5 },
  { x: 11, y: 74, tilt: 3 },
  { x: 24, y: 59, tilt: -2 },
  { x: 83, y: 68, tilt: -4 },
];

/** How long each skill holds the light before the next one takes it. */
const HOLD = 2800;

/**
 * Services, beside the phone: Ram's portrait sits at the bottom centre and his skills float around him.
 * One skill is lit at a time and its proof is set large at the top; the light moves from one to the next by itself.
 * Pointing at a skill holds the light on it. Nothing here is pressed.
 */
export default function Skills({ reducedMotion }: { reducedMotion: boolean }) {
  const [on, setOn] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (reducedMotion || held) return;
    const id = window.setInterval(() => setOn((i) => (i + 1) % SKILLS.length), HOLD);
    return () => window.clearInterval(id);
  }, [reducedMotion, held]);
  const s = SKILLS[on];
  return (
    <div className="ub-skills" onMouseLeave={() => setHeld(false)}>
      <p className="ub-skill-proof" key={s.name} aria-live="polite">
        <small>{s.name}</small>
        <b>{s.value}</b>
        <span>{s.line}</span>
      </p>
      <ul className="ub-skill-field" aria-label="What Ram is good at">
        {SKILLS.map((k, i) => {
          const at = SPOT[i % SPOT.length];
          return (
            <li
              key={k.name}
              className={i === on ? 'on' : undefined}
              style={{ left: `${at.x}%`, top: `${at.y}%`, ['--tilt' as string]: `${at.tilt}deg`, ['--n' as string]: i } as CSSProperties}
              onMouseEnter={() => {
                setOn(i);
                setHeld(true);
              }}
            >
              <span>{k.name}</span>
            </li>
          );
        })}
      </ul>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ub-skill-me" src="/vox/me.webp" alt="Ram Bhardwaj" width={900} height={892} decoding="async" />
    </div>
  );
}
