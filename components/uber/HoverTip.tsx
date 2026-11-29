import { ACCENT, trip as getTrip, type Trip, type TripId } from '@/lib/uber';
import { tripPhotos } from '@/lib/uber-photos';

/** Where the phone's screen starts on the stage's 1440 × 900 canvas (the frame at 56, 16 plus its 12px bezel). */
const SCREEN = { x: 68, y: 28 };
/** The tip sits just right of the phone's frame. The height is its tallest case, used only to keep it on the canvas. */
const TIP = { x: 492, w: 348, h: 178 };

/** At most two highlights, taken from what the stop already says: its headline number, then its proof line. Nothing new is written here. */
function highlights(t: Trip): { value?: string; text: string }[] {
  const out: { value?: string; text: string }[] = [];
  if (t.result) out.push({ value: t.result.value, text: t.result.sub });
  if (t.proof) out.push({ text: t.proof.title });
  for (const d of t.did ?? []) if (out.length < 2) out.push({ text: d });
  return out.slice(0, 2);
}

/**
 * Point at a destination in the phone and a small card opens beside the phone, level with it:
 * a photo, the name, what Ram was there, and one or two highlights. A tooltip, nothing to press.
 * `y` is the icon's centre in the phone's own pixels.
 */
export default function HoverTip({ trip, y }: { trip: TripId; y: number }) {
  const t = getTrip(trip);
  const photo = tripPhotos(trip)[0];
  const marks = highlights(t);
  const at = SCREEN.y + y;
  const top = Math.max(96, Math.min(900 - TIP.h - 24, at - 44));
  return (
    <div className="ub-tip" key={trip} aria-hidden="true" style={{ left: TIP.x, top, width: TIP.w, ['--acc' as string]: ACCENT[trip], ['--caret' as string]: `${Math.max(18, Math.min(TIP.h - 40, at - top))}px` }}>
      <div className="ub-tip-top">
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={photo.contain ? 'contain' : ''} src={photo.src} alt="" width={112} height={112} decoding="async" />
        )}
        <span className="ub-tip-text">
          <b>{t.name}</b>
          <span className="ub-tip-role">{t.pickup}</span>
          {/* the one-liner repeats the headline number, so it shows only where there is no number */}
          {!t.result && <small>{t.sub}</small>}
        </span>
      </div>
      {marks.length > 0 && (
        <ul className="ub-tip-marks">
          {marks.map((m) => (
            <li key={m.text}>
              {m.value && <b>{m.value}</b>}
              <span>{m.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
