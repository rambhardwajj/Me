"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PROJECTS } from "@/lib/data";
import {
  ACCENT,
  EXPERIENCE,
  LOGO,
  STOPS,
  minLabel,
  trip as getTrip,
  tripMinutes,
  type TripId,
} from "@/lib/uber";
import { caseHref, hasCase } from "@/lib/uber-cases";
import { stopStory, tripPhotos } from "@/lib/uber-photos";
import { Shot } from "./StagePanel";
import { Icon } from "./icons";
import Mark from "./Mark";

/** Which entry of the site's project list each trip is, for its live link and skill tags. Synappses is left out: only its role and dates are confirmed. */
const SITE_PROJECT: Partial<Record<TripId, string>> = {
  trucost: "trucost",
  leetcase: "leetcase",
  unbothrrd: "unbothered",
};

type Props = {
  id: TripId | null;
  /** The car has just driven here: the modal opens as the arrival, with the highlights only. */
  arrived?: boolean;
  onClose: () => void;
  onRide: (id: TripId) => void;
  onReserve: () => void;
  /** The tutorial is still running: one line that says what to do next. */
  coach?: string;
};

/**
 * Everything about one project, in a modal: photos, what it was, the problem, what Ram did, what came of it.
 * When the car has just driven there it opens as the arrival, and shows only the highlights of that place:
 * what Ram was there, the photos, the headline number and what he did. No trip strip, driver row, receipt or stars.
 */
export default function ProjectDialog({
  id,
  arrived,
  onClose,
  onRide,
  onReserve,
  coach,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (id && !el.open) el.showModal();
    if (!id && el.open) el.close();
  }, [id]);

  const t = id ? getTrip(id) : null;
  const site = id ? PROJECTS.find((x) => x.id === SITE_PROJECT[id]) : undefined;
  const photos = id ? tripPhotos(id) : [];
  const min = t ? tripMinutes(t) : null;
  const job = id ? EXPERIENCE.find((j) => j.trip === id) : undefined;
  const role = job?.roles[0];
  /** After a ride the modal says only what Ram did here: his own list for the stop, or its proof lines when there is no list. */
  const fromProof = !!t && !t.did && !!t.proof;
  const marks = t
    ? (t.did ??
      (t.proof
        ? [
            t.proof.badge
              ? `${t.proof.title} · ${t.proof.badge}`
              : t.proof.title,
            t.proof.note,
          ].filter((x): x is string => !!x)
        : []))
    : [];
  const events = id
    ? STOPS.filter((x) => x.type !== "you" && x.trip === id)
        .map((x) => ({ x, story: stopStory(x.id) }))
        .filter((e) => e.story.body)
    : [];

  return (
    <dialog
      ref={ref}
      className="ub-dialog"
      aria-labelledby="ub-dialog-h"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={t ? { ["--acc" as string]: ACCENT[t.id] } : undefined}
    >
      {t && (
        <div className="ub-dialog-in">
          {arrived && (
            <header className="ub-arv-head">
              <span className={`ub-arv-logo ${LOGO[t.id] ? "logo" : ""}`}>
                <Mark id={t.id} size={LOGO[t.id] ? 64 : 40} />
              </span>
              <div>
                <p className="ub-arv-k">
                  <i aria-hidden="true" />
                  You have arrived at
                </p>
                <h2 id="ub-dialog-h">{t.name}</h2>
                <p className="ub-arv-role">
                  <b>{role ? role.title : t.sub}</b>
                  {role && <span>{role.when}</span>}
                </p>
              </div>
              <button
                type="button"
                className="ub-dialog-x"
                onClick={onClose}
                aria-label="Close"
              >
                <Icon name="x" size={20} />
              </button>
            </header>
          )}
          {!arrived && (
            <header className="ub-dialog-head">
              <span className={`ub-dialog-ico ${LOGO[t.id] ? "logo" : ""}`}>
                <Mark id={t.id} size={LOGO[t.id] ? 60 : 40} />
              </span>
              <div>
                <h2 id="ub-dialog-h">{t.name}</h2>
                <p>{t.sub}</p>
              </div>
              <button
                type="button"
                className="ub-dialog-x"
                onClick={onClose}
                aria-label="Close"
              >
                <Icon name="x" size={20} />
              </button>
            </header>
          )}

          {arrived && (
            <div className={`ub-arv ${photos.length ? "" : "solo"}`}>
              {photos.length > 0 && (
                <div className={`ub-arv-gallery n${Math.min(photos.length, 3)}`}>
                  {photos.slice(0, 3).map((ph) => (
                    <figure key={ph.src}>
                      <Shot photo={ph} eager />
                      <figcaption>{ph.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
              <div className="ub-arv-side">
                {t.result && (
                  <p className="ub-arv-stat">
                    <b>{t.result.value}</b>
                    <span>{t.result.sub}</span>
                  </p>
                )}
                <p className="ub-arv-blurb">{t.blurb}</p>
                {marks.length > 0 && (
                  <ol className="ub-arv-list" aria-label="Highlights">
                    {marks.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ol>
                )}
                {t.proof && !fromProof && (
                  <p className="ub-arv-proof">
                    {t.proof.badge && <span>{t.proof.badge}</span>}
                    <b>{t.proof.title}</b>
                    {t.proof.note && <small>{t.proof.note}</small>}
                  </p>
                )}
              </div>
            </div>
          )}
          {!arrived && (
          <div className="ub-dialog-body">
            {photos.length > 0 && (
              <div
                className={`ub-dialog-photos n${Math.min(photos.length, 3)}`}
              >
                {photos.slice(0, 3).map((ph) => (
                  <figure key={ph.src}>
                    <span>
                      <Shot photo={ph} eager />
                    </span>
                    <figcaption>{ph.caption}</figcaption>
                  </figure>
                ))}
              </div>
            )}

            <div className="ub-dialog-cols">
              <div>
                <h3>What it is</h3>
                <p>{t.blurb}</p>
                {job && (
                  <>
                    <h3>Roles Ram held</h3>
                    <ol className="ub-roles">
                      {job.roles.map((r) => (
                        <li key={r.title}>
                          <b>{r.title}</b>
                          <span>{r.when}</span>
                        </li>
                      ))}
                    </ol>
                  </>
                )}
                {t.problem && (
                  <>
                    <h3>The problem</h3>
                    <p>{t.problem}</p>
                  </>
                )}
                {t.did && (
                  <>
                    <h3>What Ram did</h3>
                    <ul className="ub-ticks">
                      {t.did.map((x) => (
                        <li key={x}>
                          <i aria-hidden="true">
                            <Icon name="check" size={12} w={3.2} />
                          </i>
                          <span>{x}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {events.map(({ x, story }) => (
                  <div key={x.id}>
                    <h3>{story.title}</h3>
                    <p>{story.body}</p>
                  </div>
                ))}
              </div>
              <aside>
                {t.result && (
                  <p className="ub-bigstat">
                    <b>{t.result.value}</b>
                    <span>{t.result.sub}</span>
                  </p>
                )}
                {t.proof && (
                  <p className="ub-dialog-proof">
                    <b>{t.proof.title}</b>
                    {t.proof.badge && <span>{t.proof.badge}</span>}
                    {t.proof.note && <small>{t.proof.note}</small>}
                  </p>
                )}
                <dl className="ub-receipt">
                  {[
                    ...(t.receipt ?? []),
                    ...(min !== null
                      ? [{ label: "Distance from today", value: minLabel(min) }]
                      : []),
                  ].map((r) => (
                    <div key={r.label}>
                      <dt>{r.label}</dt>
                      <i aria-hidden="true" />
                      <dd>{r.value}</dd>
                    </div>
                  ))}
                </dl>
                {site?.stack && (
                  <p className="ub-dialog-tags">
                    {site.stack.map((x) => (
                      <span key={x}>{x}</span>
                    ))}
                  </p>
                )}
                {site?.url && (
                  <a
                    className="ub-dialog-link"
                    href={site.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open {site.domain}
                    <Icon name="out" size={16} />
                  </a>
                )}
              </aside>
            </div>
          </div>

          )}

          <footer className={`ub-dialog-foot ${arrived ? "arr" : ""}`}>
            {arrived && coach && <p className="ub-dialog-coach">{coach}</p>}
            {arrived ? (
              <button type="button" className="ub-btn line" onClick={onClose}>
                Done
              </button>
            ) : (
              <button
                type="button"
                className="ub-btn line"
                onClick={() => onRide(t.id)}
              >
                Ride there on the map
              </button>
            )}
            {hasCase(t.id) && (
              <Link className="ub-link" href={caseHref(t.id)}>
                Open as a page, with its own link
              </Link>
            )}
            <button type="button" className="ub-btn solid" onClick={onReserve}>
              Reserve Ram
            </button>
          </footer>
        </div>
      )}
    </dialog>
  );
}
