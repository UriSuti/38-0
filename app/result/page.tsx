'use client';

import { useEffect, useState, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import type { Player, SlotKey, SimResult } from '@/lib/types';
import { decodeTeam } from '@/lib/encode';
import { simulate } from '@/lib/engine';
import { encodeTeam } from '@/lib/encode';
import { track } from '@/lib/posthog';
import ResultCard from '@/components/ResultCard';
import Pitch from '@/components/Pitch';
import Confetti from '@/components/Confetti';
import playersData from '@/data/players.json';

const allPlayers = playersData.players as Player[];

function ResultContent() {
  const params = useSearchParams();
  const router = useRouter();
  const encoded = params.get('team') ?? '';

  const picks = useMemo(() => decodeTeam(encoded), [encoded]);

  const playerMap = useMemo(() => {
    if (!picks) return new Map<SlotKey, Player>();
    const m = new Map<SlotKey, Player>();
    const byId = new Map(allPlayers.map((p) => [p.id, p]));
    for (const pick of picks) {
      const p = byId.get(pick.playerId);
      if (p) m.set(pick.slot, p);
    }
    return m;
  }, [picks]);

  const result: SimResult | null = useMemo(() => {
    if (!picks || picks.length < 11) return null;
    return simulate(picks, allPlayers);
  }, [picks]);

  const [showConfetti, setShowConfetti] = useState(false);
  const [showTicker, setShowTicker] = useState(false);
  const [tickerDone, setTickerDone] = useState(false);

  useEffect(() => {
    if (!result) return;
    setShowTicker(true);
    const t = setTimeout(() => {
      setTickerDone(true);
      if (result.verdictKey === 'invincible') setShowConfetti(true);
      if (result.verdictKey === 'relegated') {
        document.body.style.backgroundColor = '#000';
      }
      track('result_shown', { verdict: result.verdictKey, points: result.points });
    }, 2500);
    return () => clearTimeout(t);
  }, [result]);

  if (!picks || !result) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-white/40">Link inválido o equipo incompleto.</p>
      </main>
    );
  }

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/share?team=${encodeTeam(picks)}&rec=${result.wins}-${result.draws}-${result.losses}&v=${encodeURIComponent(result.verdict)}`
    : '';

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: '38-0 — Mi XI', url: shareUrl });
      } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(shareUrl);
      alert('Link copiado ✓');
    }
    track('share', { verdict: result!.verdictKey });
  }

  return (
    <main className="min-h-screen flex flex-col px-4 pt-6 pb-10 gap-6 max-w-sm mx-auto">
      <Confetti active={showConfetti} />

      {/* Relegated overlay */}
      {tickerDone && result.verdictKey === 'relegated' && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-40 pointer-events-none">
          <div className="text-center">
            <div className="text-8xl font-black text-red-600 animate-pulse">DESCENSO</div>
            <div className="text-white/40 mt-2">tu equipo es una vergüenza</div>
          </div>
        </div>
      )}

      {/* Ticker animation */}
      {showTicker && !tickerDone && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-30">
          <div className="text-center">
            <div className="text-white/60 text-sm mb-4 animate-pulse uppercase tracking-widest">
              Simulando temporada…
            </div>
            <div className="flex gap-1 justify-center flex-wrap max-w-xs">
              {result.matches.slice(0, 38).map((m, i) => (
                <span
                  key={i}
                  className={[
                    'w-6 h-6 rounded text-[9px] font-bold flex items-center justify-center opacity-0',
                    m === 'W' ? 'bg-green-500 text-white' : m === 'D' ? 'bg-yellow-500 text-black' : 'bg-red-600 text-white',
                  ].join(' ')}
                  style={{ animation: `fadeIn 0.05s ease ${i * 0.06}s forwards` }}
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <h2 className="text-xl font-black text-white text-center">Tu resultado</h2>

      {tickerDone && (
        <>
          <ResultCard result={result} playerMap={playerMap} />

          {/* Formation mini view */}
          <Pitch playerMap={playerMap} size="sm" />

          {/* Actions */}
          <div className="flex flex-col gap-3 mt-2">
            <button
              onClick={share}
              className="w-full bg-yellow-400 text-black font-black text-lg py-4 rounded-2xl active:scale-95 transition-transform"
            >
              Compartir resultado 🚀
            </button>
            <button
              onClick={() => { navigator.clipboard.writeText(shareUrl); alert('Link copiado ✓'); }}
              className="w-full border border-white/20 text-white font-semibold py-3 rounded-2xl active:scale-95 transition-transform text-sm"
            >
              Copiar link
            </button>
            <button
              onClick={() => router.push('/play')}
              className="w-full border border-white/10 text-white/60 py-3 rounded-2xl active:scale-95 transition-transform text-sm"
            >
              Jugar de nuevo
            </button>
          </div>

          <p className="text-center text-[10px] text-white/20 leading-relaxed">
            Proyecto independiente, sin afiliación ni respaldo de ninguna liga, club, federación o jugador.
          </p>
        </>
      )}
    </main>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={<main className="min-h-screen flex items-center justify-center"><p className="text-white/40">Cargando…</p></main>}>
      <ResultContent />
    </Suspense>
  );
}
