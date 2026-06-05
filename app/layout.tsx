import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '38-0 — ¿Podés irte invicto?',
  description: 'Armá tu XI histórico y simulá una temporada completa. El santo grial: 0 derrotas en 38 fechas.',
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: '38-0' },
  openGraph: {
    title: '38-0 — ¿Podés irte invicto?',
    description: 'Armá tu XI histórico, simulá 38 fechas. ¿Podés terminar invicto?',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full">
      <body className="h-full bg-[#0a0a0a] text-white antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
