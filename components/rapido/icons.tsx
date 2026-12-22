/** Rapido's vehicles and the few signs this page needs, drawn for it. Side views, filled, one ink colour plus the yellow. */
const V = {
  bike: (
    <>
      <path d="M9 31.5 17 21h13l6.5 10.5" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M14 18.5h13.5c2.4 0 4 1.6 4 3.6v2.4H18.5c-2.8 0-4.5-2.4-4.5-6z" fill="currentColor" />
      <path d="m30 21-3-8.5h-4.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" transform="translate(5 0)" />
      <circle cx="10" cy="33" r="6.2" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <circle cx="38" cy="33" r="6.2" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <path d="M19 27h9l-1.5 6h-6z" className="y" />
    </>
  ),
  auto: (
    <>
      <path d="M6 33V17.5C6 12.6 9.4 10 14 10h15c3 0 4.6 1.4 6 4l6.4 11.6c.4.8.6 1.5.6 2.4v5z" fill="currentColor" />
      <path d="M6 24V17.5C6 12.6 9.4 10 14 10h15c3 0 4.6 1.4 6 4l.8 1.5H12.5V24z" className="y" />
      <path d="M16 18.5h7.5V25H16zM27 18.5h5.6l3.6 6.5H27z" className="gl" />
      <circle cx="14" cy="34" r="4.8" fill="currentColor" className="wh" />
      <circle cx="36.5" cy="34" r="4.8" fill="currentColor" className="wh" />
    </>
  ),
  cab: (
    <>
      <path d="M4 33v-6.2c0-2 1.2-3.4 3.2-3.8l5.3-1.1 4.7-6.3c1.2-1.6 2.6-2.4 4.6-2.4h7.6c1.8 0 3.2.7 4.4 2l5.7 6.6 2.6.7c1.8.5 2.9 1.8 2.9 3.7V33z" className="y" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M16.8 22l3.4-4.6c.5-.7 1.1-1 1.9-1h2V22zM27 16.4h2c.9 0 1.6.3 2.2 1L35 22h-8z" fill="currentColor" />
      <circle cx="13" cy="33.5" r="4.8" fill="currentColor" className="wh" />
      <circle cx="35" cy="33.5" r="4.8" fill="currentColor" className="wh" />
    </>
  ),
  metro: (
    <>
      <rect x="10" y="6" width="28" height="31" rx="8" fill="currentColor" />
      <rect x="14.5" y="12" width="19" height="11" rx="2.5" className="y" />
      <circle cx="17.5" cy="30" r="2.4" className="gl" />
      <circle cx="30.5" cy="30" r="2.4" className="gl" />
      <path d="m15 38-4 5M33 38l4 5" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
    </>
  ),
  parcel: (
    <>
      <path d="M7 16 24 8l17 8v17l-17 8-17-8z" className="y" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M7 16l17 8 17-8M24 24v17M15.5 12l17 8v6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
    </>
  ),
  safety: (
    <>
      <path d="M24 5 8 11v12c0 10 6.6 16.6 16 20 9.400-3.400 16-10 16-20V11z" fill="currentColor" />
      <path d="m16.500 23.500 5.500 5.500 10-11" fill="none" className="ys" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  profile: (
    <>
      <path d="M8 41c1.200-8 7.500-12 16-12s14.800 4 16 12z" fill="currentColor" />
      <path d="M12 21C12 12.500 17 7 24 7s12 5.500 12 14v2.500H12z" className="y" stroke="currentColor" strokeWidth="2.600" strokeLinejoin="round" />
      <path d="M21 17h15.500v6.500H23c-1.200 0-2-.8-2-2z" fill="currentColor" />
    </>
  ),
  home: (
    <>
      <path d="M24 5c-8.300 0-14.500 6-14.500 14C9.500 29.500 24 43 24 43s14.500-13.500 14.500-24C38.500 11 32.300 5 24 5z" fill="currentColor" />
      <circle cx="24" cy="19" r="5.500" className="y" />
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
