import type { Metadata, Viewport } from 'next';
import './uber.css';
import LazyMiniRam from '@/components/uber/LazyMiniRam';
import UberPage from '@/components/uber/UberPage';
import { PROFILE } from '@/lib/data';
import { BILLBOARD, TRIBUTE_LONG } from '@/lib/uber';
import { THEME_SCRIPT } from '@/lib/uber-cases';

import { FONTS } from './fonts';

/**
 * The launch animation plays on every load and every reload of this page. It is skipped only when the visitor comes
 * back to it from another page of this site (a case study, the main site), where it would be a wait they have already sat through.
 */
const SPLASH_SCRIPT = `try{var n=performance.getEntriesByType('navigation')[0],r=document.referrer;if(n&&(n.type==='back_forward'||(n.type==='navigate'&&r&&new URL(r).origin===location.origin)))document.querySelector('.ub').dataset.launched='1'}catch(e){}`;

const title = `${PROFILE.name}, product manager · Ram for Uber`;
/** Who, what and one number, for search results and link previews. */
const description = `${BILLBOARD.headline.before} ${BILLBOARD.headline.badge} ${BILLBOARD.headline.after} ${BILLBOARD.pitch} ${TRIBUTE_LONG}`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/uber' },
  openGraph: { title, description, type: 'website', url: '/uber' },
  twitter: { card: 'summary_large_image', title, description },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

/** The dream company portfolio: a page made only for Uber, with Ram's story inside an Uber-style app. */
export default function Uber() {
  return (
    <>
      <UberPage fonts={FONTS}>
        {/* Mini Ram. Its floating button is hidden on this page; "Ask Mini Ram" opens it. Loaded after the page itself. */}
        <LazyMiniRam />
      </UberPage>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      {/* the launch animation is skipped only when coming back from another page of the site */}
      <script dangerouslySetInnerHTML={{ __html: SPLASH_SCRIPT }} />
    </>
  );
}
