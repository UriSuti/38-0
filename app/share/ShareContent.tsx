'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Player, SlotKey, SimResult } from '@/lib/types';
import { decodeTeam } from '@/lib/encode';
import { simulate } from '@/lib/engine';
import ResultCard from '@/components/ResultCard';
import Pitch from '@/components/Pitch';
import playersData from '@/data/players.json';

const allPlayers = playersData.players as Player[];

export default function ShareContent() {
  const params = useSearchParams();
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

  if (!picks || !result) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-white/40">Link inválido.</p>
        <Link href="/" className="text-yellow-400 underline">Jugar</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col px-4 pt-6 pb-10 gap-6 max-w-sm mx-auto">
      <div className="text-center">
        <p className="text-white/50 text-sm">Alguien te comparte su XI</p>
        <h1 className="text-3xl font-black text-white mt-1">38-0</h1>
      </div>

      <ResultCard result={result} playerMap={playerMap} />
      <Pitch playerMap={playerMap} size="sm" />

      {/* CTA */}
      <Link
        href="/play"
        className="w-full bg-yellow-400 text-black font-black text-xl py-5 rounded-2xl text-center active:scale-95 transition-transform shadow-[0_0_30px_rgba(250,204,21,0.3)] block"
      >
        Armá el tuyo →
      </Link>

      <p className="text-center text-[10px] text-white/20 leading-relaxed">
        Proyecto independiente, sin afiliación ni respaldo de ninguna liga, club, federación o jugador.
      </p>
    </main>
  );
}
