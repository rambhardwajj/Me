'use client';

import { RESERVE } from '@/lib/uber';
import { Icon } from './icons';

/*
 * Ram's own booking calendar, beside the phone on Reserve Ram (Ram, 7 Dec 2026): his Google Calendar appointment
 * schedule, shown as Google serves it. The free slots are his real ones, and a booking lands in his calendar with an
 * invite to the visitor. It is the one thing beside the phone that is pressed.
 *
 * It is another site's page in a frame, so it keeps Google's own light look in both themes, and it is fetched only when
 * this screen is opened, because this component is mounted only then. The link under it opens the same page in a new tab, for a browser that blocks the frame.
 */
export default function MeetPicker() {
  return (
    <section className="ub-meet" aria-labelledby="ub-meet-h">
      <header className="ub-meet-head">
        <h4 id="ub-meet-h">{RESERVE.meet.title}</h4>
        <a href={RESERVE.meet.url} target="_blank" rel="noreferrer">
          {RESERVE.meet.open}
          <Icon name="out" size={16} w={2.2} />
        </a>
      </header>
      <div className="ub-meet-frame">
        <iframe src={RESERVE.meet.embed} title={RESERVE.meet.frame} referrerPolicy="no-referrer" />
      </div>
    </section>
  );
}
