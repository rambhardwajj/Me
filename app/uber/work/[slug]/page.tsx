import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import '../../uber.css';
import CopyLink from '@/components/uber/CopyLink';
import DocShell, { MAILTO } from '@/components/uber/DocShell';
import { Icon } from '@/components/uber/icons';
import { PROFILE } from '@/lib/data';
import { BILLBOARD, trip } from '@/lib/uber';
import { CASE_IDS, CASE_MOVED, PROPOSAL_HREF, WORK_HREF, caseHref, getCase } from '@/lib/uber-cases';

export function generateStaticParams() {
  return CASE_IDS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) return {};
  const title = `${c.t.name} case study · ${PROFILE.name}`;
  const description = c.t.result ? `${c.t.blurb} Result: ${c.t.result.value}, ${c.t.result.sub.toLowerCase()}.` : c.t.blurb;
  return { title, description, alternates: { canonical: caseHref(c.slug) }, openGraph: { title, description, type: 'article', url: caseHref(c.slug) } };
}

/**
 * One case study, in the same order every time: Problem, My role, What I owned, What I did (by theme), Results, How I worked,
 * What I would do differently. A part with nothing real to say is left out (the gaps are listed in lib/uber-cases.ts).
 */
export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const moved = CASE_MOVED[slug];
  if (moved) permanentRedirect(caseHref(moved));
  const c = getCase(slug);
  if (!c) notFound();
  const { t } = c;
  const d = c.detail;
  const next = trip(CASE_IDS[(CASE_IDS.indexOf(c.slug) + 1) % CASE_IDS.length]);
  const rows = [...(t.receipt ?? [])].filter((r) => r.value !== t.result?.value);
  // the points kept back behind "More": every point that is not one of the strongest, still under its own heading
  const rest = d?.top ? d.work.map((g) => ({ ...g, points: g.points.filter((x) => !d.top!.includes(x)) })).filter((g) => g.points.length) : [];
  const ticks = (points: string[]) => (
    <ul className="ub-ticks">
      {points.map((x) => (
        <li key={x}>
          <i aria-hidden="true">
            <Icon name="check" size={12} w={3.2} />
          </i>
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <DocShell here="work">
      <article className="ub-case">
        <Link className="ub-link ub-case-back" href={WORK_HREF}>
          <Icon name="back" size={16} w={2.4} />
          Back to all work
        </Link>
        {c.visual && (
          <figure className={`ub-case-art ${c.visual.contain ? 'contain' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.visual.src} alt={c.visual.alt} width={960} height={540} fetchPriority="high" />
            <figcaption>{c.visual.caption}</figcaption>
          </figure>
        )}
        <header className="ub-case-head">
          <p className="ub-kicker">Case study</p>
          <h1>{t.name}</h1>
          <p className="ub-case-lede">{t.blurb}</p>
        </header>

        <div className="ub-case-parts">
          {t.problem && (
            <section>
              <h2>Problem</h2>
              <p>{t.problem}</p>
            </section>
          )}
          <section>
            <h2>My role</h2>
            <ul className="ub-case-roles">
              {c.role.map((r) => (
                <li key={r.title}>
                  <b>{r.title}</b>
                  {r.when && <span>{r.when}</span>}
                </li>
              ))}
            </ul>
          </section>
          {d && (
            <section>
              <h2>What I owned</h2>
              <p>{d.owned}</p>
            </section>
          )}
          {d ? (
            <section className="ub-case-work">
              <h2>What I did</h2>
              {d.top ? (
                <>
                  <div className="top">{ticks(d.top)}</div>
                  {rest.length > 0 && (
                    <details className="ub-case-more">
                      <summary>
                        <span className="closed">More</span>
                        <span className="open">Less</span>
                        <Icon name="chevDown" size={16} w={2.4} />
                      </summary>
                      {rest.map((g) => (
                        <div key={g.title}>
                          <h3>{g.title}</h3>
                          {ticks(g.points)}
                        </div>
                      ))}
                    </details>
                  )}
                </>
              ) : (
                d.work.map((g) => (
                  <div key={g.title}>
                    <h3>{g.title}</h3>
                    {ticks(g.points)}
                  </div>
                ))
              )}
            </section>
          ) : (
            t.did && (
              <section>
                <h2>What I did</h2>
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
              </section>
            )
          )}
          {d ? (
            <section className="ub-case-result ub-case-nums">
              <h2>Results</h2>
              <dl>
                {d.numbers.map((n) => (
                  <div key={n.label}>
                    <dt>
                      {n.label}
                      {n.period && <small>{n.period}</small>}
                    </dt>
                    <dd>{n.value}</dd>
                  </div>
                ))}
              </dl>
              {d.counted && <p className="ub-case-counted">{d.counted}</p>}
              {d.live?.href && (
                <a className="ub-btn line ub-case-live" href={d.live.href} target="_blank" rel="noreferrer">
                  {d.live.label}
                  <Icon name="out" size={16} />
                </a>
              )}
            </section>
          ) : (
            (t.result || t.proof) && (
              <section className="ub-case-result">
                <h2>Result</h2>
                {t.result && (
                  <p className="ub-bigstat">
                    <b>{t.result.value}</b>
                    <span>{t.result.sub}</span>
                  </p>
                )}
                {t.proof && (
                  <p className="ub-case-proof">
                    <b>{t.proof.title}</b>
                    {[t.proof.badge, t.proof.note].filter(Boolean).map((x) => (
                      <span key={x}>{x}</span>
                    ))}
                  </p>
                )}
                {rows.length > 0 && (
                  <dl className="ub-receipt">
                    {rows.map((r) => (
                      <div key={r.label}>
                        <dt>{r.label}</dt>
                        <i aria-hidden="true" />
                        <dd>{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>
            )
          )}
          {d?.how && (
            <section>
              <h2>How I worked</h2>
              <p className="ub-case-how">
                {d.how.map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </p>
            </section>
          )}
          {c.differently && (
            <section>
              <h2>What I would do differently</h2>
              <p>{c.differently}</p>
            </section>
          )}
        </div>

        <footer className="ub-case-foot">
          <a className="ub-btn solid" href={MAILTO}>
            {BILLBOARD.contact}
          </a>
          <Link className="ub-btn line" href={caseHref(next.id)}>
            Next: {next.name}
            <Icon name="arrow" size={16} />
          </Link>
          <CopyLink />
          <Link className="ub-link" href={PROPOSAL_HREF}>
            {BILLBOARD.proposal}
          </Link>
          <Link className="ub-link" href={WORK_HREF}>
            Back to all work
          </Link>
        </footer>
      </article>
    </DocShell>
  );
}
