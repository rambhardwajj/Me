import type { ReactNode } from 'react';

/**
 * Everything drawn for /rapido. Nothing here is taken from Rapido's app: the vehicles are this page's own side views in
 * the same spirit (a white-and-yellow bike, a green-and-yellow auto, a white cab with a yellow nose), and the signs are
 * plain one-weight outlines like the app's.
 */
const INK = '#1b1f2a';
const YEL = '#ffc31d';
const wheel = (cx: number, cy: number, r = 5.4) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill={INK} />
    <circle cx={cx} cy={cy} r={r * 0.46} fill="#d9dce3" />
  </>
);

const V = {
  bike: (
    <>
      <ellipse cx="24" cy="39.5" rx="17" ry="1.6" fill="#000" opacity=".1" />
      <path d="M33 19.5l4.5 12" stroke="#8e939e" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11 32l6.5-8.5h9l3.500 8.500z" fill="#c9cdd6" />
      <path d="M13.500 20.500h9.500c1.400 0 2.300.6 2.800 1.700l.7 1.800H16c-1.900 0-3.100-1.300-2.500-3.500z" fill={INK} />
      <path d="M22.500 19.800c2.600-2.600 7.300-2.800 9.800-.6l1.700 3.300-9.500 3z" fill="#f4f5f8" stroke="#c3c7d0" strokeWidth=".8" />
      <path d="M18 27.500h10.500l-1.200 4.500H19.500z" fill={YEL} />
      <path d="M30.500 16.500l4-1.500M33 17.500l1.500 2" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <circle cx="35.800" cy="19.800" r="1.900" fill="#fff3c4" stroke="#8e939e" strokeWidth=".8" />
      {wheel(11, 33)}
      {wheel(37.500, 33)}
      <path d="M5.500 28.500c1.500-3 6-4.500 9.500-2.500" fill="none" stroke={INK} strokeWidth="1.800" strokeLinecap="round" />
    </>
  ),
  auto: (
    <>
      <ellipse cx="24" cy="40" rx="18" ry="1.6" fill="#000" opacity=".1" />
      <path d="M7 34V19c0-4.400 3-7 7.500-7H30c2.800 0 4.300 1.200 5.600 3.600L41.500 27c.4.800.5 1.400.5 2.300V34z" fill="#1ea34a" />
      <path d="M7 21.500V19c0-4.400 3-7 7.500-7H30c2.800 0 4.300 1.200 5.600 3.600l.5 1H14v5z" fill={YEL} />
      <path d="M16 19h8v8h-8zM27 19h6.200l3.300 8H27z" fill="#17301f" />
      <path d="M16 19h8v3h-8zM27 19h6.200l1.200 3H27z" fill="#fff" opacity=".18" />
      <rect x="7" y="29" width="35" height="2.200" fill="#0f7a35" />
      <circle cx="40" cy="27.500" r="1.500" fill="#fff3c4" />
      {wheel(14, 35, 4.8)}
      {wheel(36, 35, 4.8)}
    </>
  ),
  cab: (
    <>
      <ellipse cx="24" cy="39.500" rx="19" ry="1.600" fill="#000" opacity=".1" />
      <path d="M4 33.500v-5.800c0-1.900 1.100-3.200 3-3.600l5-1 4.600-6c1.100-1.500 2.500-2.300 4.400-2.300h7.400c1.700 0 3 .7 4.200 1.900l5.500 6.300 2.900.8c1.800.5 3 1.800 3 3.700v6z" fill="#f4f5f8" stroke="#c3c7d0" strokeWidth=".9" />
      <path d="M4 33.500v-5.800c0-1.900 1.100-3.200 3-3.600l5-1 1.500-2 3 12.400z" fill={YEL} />
      <path d="M17 22.500l3.300-4.400c.5-.7 1.100-1 1.900-1H24v5.400zM26.500 17.100h2.200c.9 0 1.600.3 2.200 1l3.800 4.400h-8.200z" fill={INK} />
      <rect x="20.500" y="12.300" width="7" height="2.700" rx="1.200" fill={YEL} stroke={INK} strokeWidth=".8" />
      <circle cx="42.200" cy="27.800" r="1.400" fill="#fff3c4" />
      {wheel(13, 34, 4.900)}
      {wheel(35.500, 34, 4.900)}
    </>
  ),
};
export type VIcon = keyof typeof V;

export function VehicleIcon({ name, size = 40 }: { name: VIcon; size?: number }) {
  return (
    <svg className="rd-v" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {V[name]}
    </svg>
  );
}

/** One-weight outlines on a 24 grid. `home` is the one filled sign, as in the app. */
const S: Record<string, ReactNode> = {
  home: <path d="M4.500 10.600 12 4l7.500 6.600V19a1.500 1.500 0 0 1-1.500 1.500h-3.500v-5.500h-5v5.500H6A1.500 1.500 0 0 1 4.500 19z" fill="currentColor" stroke="none" />,
  parcel: (
    <>
      <path d="M4 5h16v4H4zM5.500 9v10h13V9" />
      <path d="M9.500 13h5" />
    </>
  ),
  travel: (
    <>
      <rect x="6" y="7" width="12" height="13" rx="2" />
      <path d="M9.500 7V4.500h5V7M9.500 10.500v6M12 10.500v6M14.500 10.500v6M8.500 20v1.500M15.500 20v1.500" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8.500" r="3.500" />
      <path d="M5 19.500v-1c0-2.500 2.200-4 4.500-4h5c2.300 0 4.500 1.500 4.500 4v1z" />
    </>
  ),
  recent: (
    <>
      <path d="M5 12a7.500 7.500 0 1 0 2.200-5.300L4.500 9.300" />
      <path d="M4.500 5.300v4h4M12 8v4.300l2.800 1.700" />
    </>
  ),
  heart: <path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.300a4.300 4.300 0 0 1 7.500 2.500C19.500 15.400 12 20 12 20z" />,
  stop: (
    <>
      <path d="M12 3.500 20.500 12 12 20.500 3.500 12z" fill="currentColor" />
      <path d="M12 9v6M9 12h6" stroke="#fff" />
    </>
  ),
  locate: (
    <>
      <circle cx="12" cy="12" r="6.500" />
      <circle cx="12" cy="12" r="2.600" fill="currentColor" stroke="none" />
      <path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3" />
    </>
  ),
  share: (
    <>
      <circle cx="6.500" cy="12" r="2.300" />
      <circle cx="17" cy="6" r="2.300" />
      <circle cx="17" cy="18" r="2.300" />
      <path d="m8.500 10.900 6.500-3.800M8.500 13.100l6.500 3.800" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 5.800v5.700c0 4.500 2.900 7.700 7 9.500 4.100-1.800 7-5 7-9.500V5.800z" fill="currentColor" stroke="none" />
      <path d="m9 12 2.200 2.200L15.200 10" stroke="#fff" strokeWidth="2" />
    </>
  ),
  seal: (
    <>
      <path d="m12 2.500 2.300 1.800 2.900-.3 1 2.700 2.500 1.500-.8 2.800.8 2.800-2.500 1.500-1 2.700-2.900-.3L12 19.500l-2.300-1.800-2.900.3-1-2.700-2.500-1.500.8-2.800-.8-2.800 2.500-1.500 1-2.700 2.900.3z" fill="currentColor" stroke="none" />
      <path d="m8.800 11 2.200 2.200 4.200-4.200" stroke="var(--seal, #2c5edf)" strokeWidth="2" />
    </>
  ),
  mail: (
    <>
      <rect x="3.500" y="5.500" width="17" height="13" rx="2" />
      <path d="m4.500 7.500 7.500 5.500 7.500-5.500" />
    </>
  ),
  message: (
    <>
      <path d="M4 5h16v11H8l-4 3.500z" fill="currentColor" stroke="none" />
      <path d="M7.500 9h9M7.500 12h9" stroke="#fff" strokeWidth="1.400" />
    </>
  ),
  pencil: <path d="m5 19 .8-3.700L15.500 5.600a1.500 1.500 0 0 1 2.100 0l.8.800a1.500 1.500 0 0 1 0 2.100L8.700 18.200z" fill="currentColor" stroke="none" />,
  percent: (
    <>
      <path d="m12 2.500 2.300 1.800 2.900-.3 1 2.700 2.500 1.500-.8 2.800.8 2.800-2.500 1.500-1 2.700-2.900-.3L12 19.500l-2.300-1.800-2.900.3-1-2.700-2.500-1.500.8-2.800-.8-2.800 2.500-1.500 1-2.700 2.900.3z" fill="#1eb564" stroke="none" />
      <path d="m9 14 6-6" stroke="#fff" strokeWidth="1.600" />
      <circle cx="9.300" cy="8.800" r="1.100" fill="#fff" stroke="none" />
      <circle cx="14.700" cy="13.200" r="1.100" fill="#fff" stroke="none" />
    </>
  ),
  free: (
    <>
      <circle cx="12" cy="12" r="9" fill="#0b0d14" stroke="none" />
      <rect x="7" y="8.500" width="10" height="7" rx="1.500" fill="#ffc31d" stroke="none" />
      <path d="M13.500 12H17" stroke="#0b0d14" strokeWidth="1.600" />
    </>
  ),
  chev: <path d="m9 5 7 7-7 7" />,
  chevL: <path d="m15 5-7 7 7 7" />,
  arrowL: <path d="M19 12H5.500M11 6l-6 6 6 6" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5.500 12.500 4.200 4.200L18.500 7.500" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="10.500" cy="10.500" r="6" />
      <path d="m15 15 5 5" />
    </>
  ),
  home2: <path d="M4.500 10.600 12 4l7.500 6.600V19a1.500 1.500 0 0 1-1.500 1.500h-3.500v-5.500h-5v5.500H6A1.500 1.500 0 0 1 4.500 19z" />,
  out: <path d="M13 5h6v6M19 5l-8.500 8.500M10 6H5v13h13v-5" />,
  again: (
    <>
      <path d="M19 12a7 7 0 1 1-2.100-5" />
      <path d="M19.500 4v4h-4" />
    </>
  ),
  chat: <path d="M4 5h16v11H8l-4 3.500z" />,
  calendar: (
    <>
      <rect x="4" y="5.500" width="16" height="14" rx="2" />
      <path d="M4 10h16M8.500 3.500v4M15.500 3.500v4" />
    </>
  ),
  swap: <path d="M7 4v15M3.500 7.500 7 4l3.500 3.500M17 20V5M13.500 16.500 17 20l3.500-3.500" />,
  doc: (
    <>
      <path d="M7 3.500h7l4 4V20a.5.500 0 0 1-.5.500h-10.500a.5.500 0 0 1-.5-.5V4a.5.500 0 0 1 .5-.5z" />
      <path d="M13.500 3.500V8H18M9.500 12.500h5M9.500 16h5" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </>
  ),
};
export type SignName = keyof typeof S;

export function Sign({ name, size = 24, w = 1.7 }: { name: string; size?: number; w?: number }) {
  return (
    <svg className="rd-i" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {S[name]}
    </svg>
  );
}

/** The ring pin of the app's maps: green for the pickup, red for the drop. */
export function RingPin({ kind, size = 18 }: { kind: 'pickup' | 'drop'; size?: number }) {
  return <i className={`rd-ring ${kind}`} style={{ width: size, height: size }} aria-hidden="true" />;
}

/** The picture beside "Check your pickup point": a pin on a folded map. */
export function PinArt() {
  return (
    <svg width="40" height="44" viewBox="0 0 40 44" aria-hidden="true">
      <path d="M4 26 14 22l12 4 10-4v14l-10 4-12-4-10 4z" fill="#dff3e4" />
      <path d="m14 22 12 4v14l-12-4z" fill="#f1ead6" />
      <path d="M20 2c-5.500 0-9.500 4.100-9.500 9.300C10.500 18 20 30 20 30s9.500-12 9.500-18.700C29.500 6.100 25.500 2 20 2z" fill="#0f9d47" />
      <circle cx="20" cy="11.500" r="4" fill="#fff" />
    </svg>
  );
}

/** The picture in the "longer read" card: an open book with a spark. */
export function ReadArt() {
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true">
      <path d="M6 42 20 14l8 10-10 20z" fill="#ff8a1f" opacity=".9" />
      <path d="M4 46 15 26l6 7z" fill="#ffc31d" />
      <circle cx="33" cy="22" r="14" fill="#1d5fd6" />
      <circle cx="33" cy="22" r="10" fill="#fff" />
      <path d="M33 15v7.500l4.500 3" fill="none" stroke="#1d5fd6" strokeWidth="2.600" strokeLinecap="round" />
      <path d="m46 4-6 11h5l-3 9 9-12h-5z" fill="#ffc31d" stroke="#fff" strokeWidth="1" />
    </svg>
  );
}

/** The radar shown while a captain is looked for: a small plan of streets with a wedge that sweeps round it. */
export function Radar() {
  return (
    <div className="rd-radar" aria-hidden="true">
      <svg width="107" height="107" viewBox="0 0 107 107">
        <defs>
          <clipPath id="rd-radar-c">
            <circle cx="53.500" cy="53.500" r="53.500" />
          </clipPath>
        </defs>
        <g clipPath="url(#rd-radar-c)">
          <rect width="107" height="107" fill="#e2e3e6" />
          <path d="M-5 34h60l18-40M30 120V70l25-36M55 34l60 30M30 70H-5M62 120l8-45 45 5M70 75l-15-41" fill="none" stroke="#fff" strokeWidth="6" />
          <path d="M22 44h20l-9 18H22z" fill="#a9d0e6" />
          <path d="M78 96h26v18H74z" fill="#a9d0e6" />
        </g>
      </svg>
      <i />
      <b />
    </div>
  );
}
