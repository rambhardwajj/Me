'use client';

import { useEffect, useRef, useState } from 'react';
import { IDEA } from '@/lib/uber';
import FILM from '@/public/uber/idea-film.json';

export const FILM_SRC = '/uber/idea-film.mp4';
export const FILM_POSTER = '/uber/idea-film.jpg';
export const FILM_CAPTIONS = '/uber/idea-film.vtt';

/** When each chapter starts in the film, in seconds, in the order of the chapters. */
const STARTS = IDEA.scenes.map((s) => (FILM.starts as Record<string, number>)[s.id] ?? 0);
/** The chapter on screen at a moment of the film. The opening card counts as the first chapter, the closing card as the last. */
export const chapterAt = (t: number) => Math.max(0, STARTS.findLastIndex((s) => t >= s));
export const chapterStart = (i: number) => STARTS[Math.max(0, Math.min(STARTS.length - 1, i))] ?? 0;

type Props = {
  playing: boolean;
  /** Jump to a chapter: a new `n` asks again, even for the same chapter. -1 is the very start. */
  seek: { n: number; chapter: number };
  onChapter: (i: number) => void;
  onPlaying: (playing: boolean) => void;
};

/**
 * The idea, as a narrated film, beside the phone. Nothing here is pressed: the phone holds play, pause and restart,
 * and this follows. Above the picture a strip shows which chapter is playing.
 */
export default function IdeaFilm({ playing, seek, onChapter, onPlaying }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const calls = useRef({ onChapter, onPlaying });
  useEffect(() => {
    calls.current = { onChapter, onPlaying };
  });

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!playing) return v.pause();
    // a browser may refuse to start a film with sound; then the phone's button shows Play and one tap starts it
    v.play().catch(() => calls.current.onPlaying(false));
  }, [playing]);

  useEffect(() => {
    const v = video.current;
    if (!v || !seek.n) return;
    v.currentTime = seek.chapter < 0 ? 0 : chapterStart(seek.chapter);
  }, [seek]);

  const at = chapterAt(t);
  const said = useRef(-1);
  useEffect(() => {
    if (said.current !== at) calls.current.onChapter(at);
    said.current = at;
  }, [at]);

  const total = FILM.seconds || 1;
  return (
    <div className="ub-idea film">
      <ol className="ub-film" aria-label="Chapters of the film">
        {IDEA.scenes.map((x, i) => {
          const from = i === 0 ? 0 : STARTS[i];
          const to = i === STARTS.length - 1 ? total : STARTS[i + 1];
          const done = Math.max(0, Math.min(1, (t - from) / (to - from || 1)));
          return (
            <li key={x.id} aria-current={i === at ? 'step' : undefined} className={i === at ? 'on' : ''}>
              <span className="ub-film-bar" aria-hidden="true">
                <i style={{ transform: `scaleX(${done})` }} />
              </span>
              <small>{x.tab}</small>
            </li>
          );
        })}
      </ol>
      <div className="ub-film-screen">
        <video
          ref={video}
          src={FILM_SRC}
          poster={FILM_POSTER}
          playsInline
          preload="metadata"
          // no controls here: they are in the phone
          tabIndex={-1}
          onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
          onSeeked={(e) => setT(e.currentTarget.currentTime)}
          onEnded={() => calls.current.onPlaying(false)}
        >
          <track kind="captions" src={FILM_CAPTIONS} srcLang="en" label="English" default />
        </video>
      </div>
      <p className="ub-film-note">{IDEA.film.note}</p>
    </div>
  );
}
