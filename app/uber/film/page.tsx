import type { Metadata } from 'next';
import '../uber.css';
import FilmFrame from '@/components/uber/FilmFrame';

/**
 * One frame of the idea's film, 1280 × 720, picked by the address: ?scene=tablet&survey=2.
 * It exists so the film can be re-recorded from the same graphics the page uses (see scripts/uber-film). Nothing links here.
 */
export const metadata: Metadata = { title: 'Film frame', robots: { index: false, follow: false } };

export default function Film() {
  return <FilmFrame />;
}
