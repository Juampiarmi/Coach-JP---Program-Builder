import type { Metadata, Viewport } from 'next';
import { Chakra_Petch, Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/AppShell';
import { DEVELOPER } from '@/config';
import './globals.css';

const chakra = Chakra_Petch({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-chakra' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: { default: 'La Habana Café — Panel de Comandas', template: '%s | La Habana Café' },
  description: `Sistema de comandas, stock y personal de La Habana Café. Powered by ${DEVELOPER}.`,
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: '#0A0D12', colorScheme: 'dark', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR" className={`${chakra.variable} ${inter.variable}`}>
      <body className="min-h-dvh font-sans text-slate-200 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
