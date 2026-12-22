import type { Metadata, Viewport } from 'next';
import { Anek_Latin } from 'next/font/google';
import '../uber/uber.css';
import './rapido.css';
import RapidoPage from '@/components/rapido/RapidoPage';
import LazyMiniRam from '@/components/uber/LazyMiniRam';
import { PROFILE } from '@/lib/data';
import { STAGE, TRIBUTE } from '@/lib/rapido';

/** One family at two widths: wide for signs and headlines, normal for reading. Drawn in India, for Indian scripts and Latin together. */
const anek = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--font-anek', display: 'swap' });

const title = `${PROFILE.name}, product manager · Ram for Rapido`;
const description = `${STAGE.headline.join(' ')} ${STAGE.line} ${TRIBUTE}`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/rapido' },
  openGraph: { title, description, type: 'website', url: '/rapido' },
  // not in search until Ram says it is ready: the wording still waits on his screenshots
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f9c935' };

/** Ram's portfolio made for Rapido: the same career as /uber, in a Rapido-style app. */
export default function Rapido() {
  return (
    <RapidoPage fonts={anek.variable}>
      <LazyMiniRam />
    </RapidoPage>
  );
}
