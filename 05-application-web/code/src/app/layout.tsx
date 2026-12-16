import type { Metadata, Viewport } from 'next';
import { Barlow, Barlow_Condensed, Figtree } from 'next/font/google';

import { Coque } from '@/components/coque/coque';
import { projet } from '@/contenu';
import { verifierMedias } from '@/contenu/verifier-medias';
import { dateLongue } from '@/lib/dates';

import '@/styles/globals.css';

const figtree = Figtree({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--police-figtree', display: 'swap' });
const barlow = Barlow({ subsets: ['latin'], weight: ['500', '600'], variable: '--police-barlow', display: 'swap' });
const condense = Barlow_Condensed({ subsets: ['latin'], weight: ['700'], variable: '--police-condense', display: 'swap' });

export const metadata: Metadata = {
  title: 'LIFEWISE · Tableau de bord du projet',
  description: 'Le projet LIFEWISE du module Computer Vision BDAI3 : chaîne, équipes, résultats, application, avancement.',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#0A0A0B', colorScheme: 'dark' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  verifierMedias();
  return (
    <html lang="fr" className={`${figtree.variable} ${barlow.variable} ${condense.variable}`}>
      <body>
        <Coque etat={`État au ${dateLongue(projet.dateEtat)}`}>{children}</Coque>
      </body>
    </html>
  );
}
