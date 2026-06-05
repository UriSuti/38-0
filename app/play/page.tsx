'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Player, Pick, SlotKey, Era } from '@/lib/types';
import { ALL_SLOTS } from '@/lib/types';
import { encodeTeam } from '@/lib/encode';
import { track } from '@/lib/posthog';
import PlayerCard from '@/components/PlayerCard';
import Pitch from '@/components/Pitch';
import SlotMachine from '@/components/SlotMachine';
import playersData from '@/data/players.json';

const players = playersData.players as Player[];
const clubsByEra = playersData.clubsByEra as Record<string, Era[]>;
const allClubs = Object.keys(clubsByEra);

type Phase = 'spin' | 'candidates' | 'assigning' | 'done';

interface GameState {
  picks: Pick[];
  currentDraw: { club: string; era: Era } | null;
  candidates: Player[];
  selectedPlayer: Player | null;
  phase: Phase;
  skipsClub: number;
  skipsEra: number;
}

const INITIAL: GameState = {
  picks: [],
  currentDraw: null,
  candidates: [],
  selectedPlayer: null,
  phase: 'spin',
  skipsClub: 1,
  skipsEra: 1,
};

function randEl<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function drawClubEra(excludePlayerIds: Set<string>): { club: string; era: Era; candidates: Player[] } {
  const available = players.filter((p) => !excludePlayerIds.has(p.id));
  // Try random club+era combos until we find one with candidates
  for (let attempt = 0; attempt < 40; attempt++) {
    const club = randEl(allClubs);
    const eras = clubsByEra[club];
    const era = randEl(eras);
    const pool = available.filter((p) => p.club === club && p.era === era);
    if (pool.length >= 2) {
      return { club, era, candidates: pool.slice(0, 6) };
    }
  }
  // Fallback: any era, pick most populated
  const era = randEl(['1990s', '2000s', '2010s'] as Era[]);
  const pool = available.filter((p) => p.era === era).slice(0, 6);
  return { club: 'Selección histórica', era, candidates: pool };
}

export default function PlayPage() {
  const router = useRouter();
  const [state, setState] = useState<GameState>(INITIAL);
  const playerMap = useMemo(() => {
    const m = new Map<SlotKey, Player>();
    const pById = new Map(players.map((p) => [p.id, p]));
    for (const pick of state.picks) {
      const p = pById.get(pick.playerId);
      if (p) m.set(pick.slot, p);
    }
    return m;
  }, [state.picks]);

  const filledSlots = useMemo(() => new Set(state.picks.map((p) => p.slot)), [state.picks]);
  const emptySlots = useMemo(() => ALL_SLOTS.filter((s) => !filledSlots.has(s)), [filledSlots]);
  const usedIds = useMemo(() => new Set(state.picks.map((p) => p.playerId)), [state.picks]);

  const spinning = state.phase === 'spin';

  // Kick off first spin on mount
  const initialized = useRef(false);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      startSpin();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startSpin(overrideClub?: string, overrideEra?: Era) {
    setState((s) => ({ ...s, phase: 'spin', selectedPlayer: null }));
    // Draw happens after spin animation ends (onSpinDone)
    // We pre-compute the draw now and pass it through
    const { club, era, candidates } = drawClubEra(usedIds);
    const finalClub = overrideClub ?? club;
    const finalEra = overrideEra ?? era;
    const finalCandidates = overrideClub || overrideEra
      ? (() => {
          const pool = players.filter((p) => !usedIds.has(p.id) && p.club === finalClub && p.era === finalEra);
          return pool.length >= 2 ? pool.slice(0, 6) : candidates;
        })()
      : candidates;

    pendingDraw.current = { club: finalClub, era: finalEra, candidates: finalCandidates };
  }

  const pendingDraw = useRef<{ club: string; era: Era; candidates: Player[] } | null>(null);

  function onSpinDone() {
    if (!pendingDraw.current) return;
    const { club, era, candidates } = pendingDraw.current;
    setState((s) => ({
      ...s,
      phase: 'candidates',
      currentDraw: { club, era },
      candidates,
    }));
  }

  function selectPlayer(player: Player) {
    setState((s) => ({ ...s, selectedPlayer: player, phase: 'assigning' }));
  }

  const assignToSlot = useCallback(
    (slot: SlotKey) => {
      setState((s) => {
        if (!s.selectedPlayer) return s;
        const newPick: Pick = { playerId: s.selectedPlayer.id, slot };
        const newPicks = [...s.picks, newPick];
        track('player_assigned', { player: s.selectedPlayer.id, slot, round: newPicks.length });
        return { ...s, picks: newPicks, selectedPlayer: null, phase: 'done' };
      });
    },
    [],
  );

  // After assigning, either next round or finish
  useEffect(() => {
    if (state.phase !== 'done') return;
    if (state.picks.length === 11) {
      const encoded = encodeTeam(state.picks);
      track('game_complete', { encoded });
      router.push(`/result?team=${encoded}`);
    } else {
      const t = setTimeout(() => startSpin(), 400);
      return () => clearTimeout(t);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.picks.length]);

  function skipClub() {
    if (state.skipsClub <= 0) return;
    setState((s) => ({ ...s, skipsClub: s.skipsClub - 1 }));
    const era = state.currentDraw?.era;
    const pool = players.filter((p) => !usedIds.has(p.id) && p.era === era);
    const clubs = [...new Set(pool.map((p) => p.club))];
    const newClub = randEl(clubs.filter((c) => c !== state.currentDraw?.club)) ?? randEl(clubs);
    startSpin(newClub, era);
  }

  function skipEra() {
    if (state.skipsEra <= 0) return;
    setState((s) => ({ ...s, skipsEra: s.skipsEra - 1 }));
    const club = state.currentDraw?.club;
    if (club && clubsByEra[club]) {
      const eras = clubsByEra[club].filter((e) => e !== state.currentDraw?.era);
      startSpin(club, randEl(eras.length ? eras : clubsByEra[club]));
    } else {
      startSpin();
    }
  }

  const round = state.picks.length + 1;
  const showCandidates = state.phase === 'candidates' || state.phase === 'assigning';

  return (
    <main className="min-h-screen flex flex-col px-4 pt-4 pb-8 gap-4 max-w-sm mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={() => router.push('/')} className="text-white/40 text-sm">← Salir</button>
        <span className="text-white/60 text-sm font-medium">Ronda {Math.min(round, 11)}/11</span>
        <div className="flex gap-2 text-xs">
          <button
            onClick={skipClub}
            disabled={state.skipsClub <= 0 || !showCandidates}
            className={`px-2 py-1 rounded-lg border transition-all ${
              state.skipsClub > 0 && showCandidates
                ? 'border-blue-400/50 text-blue-400 active:scale-95'
                : 'border-white/10 text-white/20 cursor-not-allowed'
            }`}
          >
            Skip Club ({state.skipsClub})
          </button>
          <button
            onClick={skipEra}
            disabled={state.skipsEra <= 0 || !showCandidates}
            className={`px-2 py-1 rounded-lg border transition-all ${
              state.skipsEra > 0 && showCandidates
                ? 'border-purple-400/50 text-purple-400 active:scale-95'
                : 'border-white/10 text-white/20 cursor-not-allowed'
            }`}
          >
            Skip Época ({state.skipsEra})
          </button>
        </div>
      </div>

      {/* Slot machine */}
      <SlotMachine
        club={state.currentDraw?.club ?? '...'}
        era={state.currentDraw?.era ?? '...'}
        spinning={spinning}
        onDone={onSpinDone}
      />

      {/* Assigning hint */}
      {state.phase === 'assigning' && (
        <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-xl px-4 py-2 text-sm text-yellow-300 text-center">
          Tocá un puesto libre en la cancha para asignar a{' '}
          <strong>{state.selectedPlayer?.name}</strong>
        </div>
      )}

      {/* Candidates */}
      {showCandidates && state.candidates.length > 0 && (
        <div>
          <p className="text-xs text-white/40 mb-2 text-center uppercase tracking-widest">
            Elegí un jugador
          </p>
          <div className="grid grid-cols-2 gap-3">
            {state.candidates.map((p) => {
              const alreadyUsed = usedIds.has(p.id);
              return (
                <div key={p.id} className="relative">
                  <PlayerCard
                    player={p}
                    selected={state.selectedPlayer?.id === p.id}
                    onClick={() => selectPlayer(p)}
                    disabled={alreadyUsed || state.phase === 'assigning'}
                  />
                  {alreadyUsed && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/70 text-xs text-white/70 font-bold">
                      Demasiado tarde 😬
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pitch */}
      <div className="mt-auto">
        <Pitch
          playerMap={playerMap}
          activeSlot={state.phase === 'assigning' ? undefined : null}
          onSlotClick={state.phase === 'assigning' ? assignToSlot : undefined}
        />
      </div>

      {/* Empty slots hint when assigning */}
      {state.phase === 'assigning' && emptySlots.length > 0 && (
        <p className="text-[10px] text-white/30 text-center">
          Puestos disponibles: {emptySlots.join(', ')}
        </p>
      )}
    </main>
  );
}
