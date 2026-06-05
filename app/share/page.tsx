import { Suspense } from 'react';
import type { Metadata } from 'next';
import ShareContent from './ShareContent';

interface Props {
  searchParams: Promise<{ team?: string; rec?: string; v?: string }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const rec = sp.rec ?? '?-?-?';
  const v = sp.v ? decodeURIComponent(sp.v) : 'Resultado desconocido';
  const team = sp.team ?? '';

  const ogUrl = `/api/og?team=${team}&rec=${rec}&v=${encodeURIComponent(v)}`;

  return {
    title: `38-0 — ${v} (${rec})`,
    description: `¿Podés superar este resultado? Armá tu propio XI histórico.`,
    openGraph: {
      title: `38-0 — ${v}`,
      description: `Resultado: ${rec} · ${v}`,
      images: [{ url: ogUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `38-0 — ${v}`,
      images: [ogUrl],
    },
  };
}

export default function SharePage() {
  return (
    <Suspense fallback={<main className="min-h-screen flex items-center justify-center"><p className="text-white/40">Cargando…</p></main>}>
      <ShareContent />
    </Suspense>
  );
}
