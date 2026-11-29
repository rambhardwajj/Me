'use client';

import { useSyncExternalStore } from 'react';
import { IDEA, TRIBUTE_LONG, type IdeaSceneId } from '@/lib/uber';
import { IdeaGraphic } from './IdeaGraphics';

const noWatch = () => () => {};

/** One still of the film: a chapter's graphic with its title and line, or the opening or closing card. */
export default function FilmFrame() {
  const search = useSyncExternalStore(noWatch, () => window.location.search, () => '');
  const q = new URLSearchParams(search);
  const id = q.get('scene') ?? 'intro';
  const survey = Number(q.get('survey') ?? 0);
  const at = IDEA.scenes.findIndex((s) => s.id === id);
  const sc = at >= 0 ? IDEA.scenes[at] : null;
  return (
    <div className="ub ub-filmframe" data-theme="dark">
      <header>
        <b>Ram</b>
        <small>{TRIBUTE_LONG}</small>
        {sc && (
          <span>
            {at + 1} of {IDEA.scenes.length} · {sc.tab}
          </span>
        )}
      </header>
      {sc ? (
        <>
          <div className="ub-idea-stage" key={`${sc.id}-${survey}`}>
            <IdeaGraphic id={sc.id as IdeaSceneId} survey={survey} onSurvey={() => {}} />
          </div>
          <footer>
            <h1>{sc.title}</h1>
            <p>{sc.text}</p>
          </footer>
        </>
      ) : id === 'outro' ? (
        <div className="ub-filmcard">
          <p className="ub-kicker">{IDEA.kicker}</p>
          <h1>That is the idea.</h1>
          <p>The full proposal, with every assumption marked, is on this page.</p>
        </div>
      ) : (
        <div className="ub-filmcard">
          <p className="ub-kicker">{IDEA.kicker}</p>
          <h1>{IDEA.title}</h1>
          <p>{IDEA.line}</p>
        </div>
      )}
    </div>
  );
}
