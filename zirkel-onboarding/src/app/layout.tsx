import type { Metadata, Viewport } from 'next';
import { Chakra_Petch, Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { BRAND } from '@/config';
import './globals.css';

const chakra = Chakra_Petch({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-chakra' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: `${BRAND.name} | ${BRAND.slogan}`,
  description: 'Contanos cómo trabaja tu negocio y recibí el blueprint técnico del sistema que necesitás.',
};

export const viewport: Viewport = { themeColor: '#0A0D12', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR" className={`${chakra.variable} ${inter.variable}`}>
      <body className="min-h-dvh font-sans text-slate-200 antialiased">{children}</body>
    </html>
  );
}
