import type { Metadata, Viewport } from 'next';
import { Anek_Latin, Inter } from 'next/font/google';
import '../uber/uber.css';
import './rapido.css';
import RapidoPage from '@/components/rapido/RapidoPage';
import LazyMiniRam from '@/components/uber/LazyMiniRam';
import { PROFILE } from '@/lib/data';
import { STAGE, TRIBUTE } from '@/lib/rapido';

/** Beside the phone: one family at two widths, wide for signs and headlines, normal for reading. */
const anek = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--font-anek', display: 'swap' });
/** In the phone: the face the app itself is set in, as far as Ram's recording shows. */
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

const title = `${PROFILE.name}, product manager · Ram for Rapido`;
const description = `${STAGE.headline.join(' ')} ${STAGE.line} ${TRIBUTE}`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/rapido' },
  openGraph: { title, description, type: 'website', url: '/rapido' },
  // not in search until Ram says it is ready
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffc31d' };

/** Ram's portfolio made for Rapido: the same career as /uber, in a Rapido-style app. */
export default function Rapido() {
  return (
    <RapidoPage fonts={`${anek.variable} ${inter.variable}`}>
      <LazyMiniRam />
    </RapidoPage>
  );
}
