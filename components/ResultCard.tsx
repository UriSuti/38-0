'use client';

import React from 'react';
import type { SimResult } from '@/lib/types';
import type { Player, SlotKey } from '@/lib/types';

interface Props {
  result: SimResult;
  playerMap: Map<SlotKey, Player>;
}

const VERDICT_STYLES: Record<string, { bg: string; text: string; emoji: string }> = {
  invincible:   { bg: 'bg-gradient-to-br from-yellow-400 to-amber-500', text: 'text-black', emoji: '🏆' },
  champion_cl:  { bg: 'bg-gradient-to-br from-blue-500 to-indigo-600', text: 'text-white', emoji: '🥇' },
  champion:     { bg: 'bg-gradient-to-br from-green-500 to-emerald-600', text: 'text-white', emoji: '🏅' },
  cups:         { bg: 'bg-gradient-to-br from-cyan-600 to-teal-700', text: 'text-white', emoji: '🎯' },
  mid:          { bg: 'bg-gradient-to-br from-gray-600 to-gray-700', text: 'text-white', emoji: '😐' },
  relegated:    { bg: 'bg-gradient-to-br from-red-800 to-black', text: 'text-red-200', emoji: '💀' },
};

function Bar({ label, value, max = 100 }: { label: string; value: number; max?: number }) {
  const pct = Math.round((value / max) * 100);
  const color = value >= 70 ? 'bg-green-400' : value >= 50 ? 'bg-yellow-400' : 'bg-red-400';
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 text-xs text-white/60 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-8 text-right text-xs text-white/80 font-mono">{value.toFixed(0)}</span>
    </div>
  );
}

export default function ResultCard({ result, playerMap }: Props) {
  const style = VERDICT_STYLES[result.verdictKey] ?? VERDICT_STYLES.mid;
  const mvp = [...playerMap.values()].find((p) => p.id === result.mvpId);
  const weak = [...playerMap.values()].find((p) => p.id === result.weakLinkId);

  const matchRows: React.ReactElement[] = [];
  for (let i = 0; i < result.matches.length; i += 10) {
    matchRows.push(
      <div key={i} className="flex gap-0.5 justify-center">
        {result.matches.slice(i, i + 10).map((m, j) => (
          <span
            key={j}
            className={[
              'w-5 h-5 rounded text-[9px] font-bold flex items-center justify-center',
              m === 'W' ? 'bg-green-500 text-white' : m === 'D' ? 'bg-yellow-500 text-black' : 'bg-red-600 text-white',
            ].join(' ')}
          >
            {m}
          </span>
        ))}
      </div>,
    );
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Verdict banner */}
      <div className={`rounded-2xl p-5 text-center ${style.bg} ${style.text}`}>
        <div className="text-5xl mb-2">{style.emoji}</div>
        <div className="text-2xl font-black tracking-tight">{result.verdict}</div>
        <div className="text-5xl font-black mt-3 tabular-nums">
          {result.wins}V · {result.draws}E · {result.losses}D
        </div>
        <div className="text-lg mt-1 opacity-80">{result.points} puntos · {result.gf}:{result.gc}</div>
      </div>

      {/* Line ratings */}
      <div className="bg-white/5 rounded-2xl p-4 flex flex-col gap-2">
        <Bar label="DEF" value={result.def} />
        <Bar label="MED" value={result.med} />
        <Bar label="ATQ" value={result.atq} />
        <Bar label="QUÍ" value={result.chemistry} />
        <Bar label="RTG" value={result.teamRating} />
      </div>

      {/* MVP & weak link */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-2xl p-3 text-center">
          <div className="text-xs text-yellow-400 font-semibold mb-1">⭐ MVP</div>
          <div className="text-sm text-white font-bold">{mvp?.name ?? '—'}</div>
          <div className="text-xs text-white/50">{mvp?.club}</div>
        </div>
        <div className="bg-red-400/10 border border-red-400/30 rounded-2xl p-3 text-center">
          <div className="text-xs text-red-400 font-semibold mb-1">⚠ Eslabón</div>
          <div className="text-sm text-white font-bold">{weak?.name ?? '—'}</div>
          <div className="text-xs text-white/50">{weak?.club}</div>
        </div>
      </div>

      {/* Match ticker */}
      <div className="bg-white/5 rounded-2xl p-4">
        <div className="text-xs text-white/40 text-center mb-2 uppercase tracking-widest">Temporada fecha a fecha</div>
        <div className="flex flex-col gap-1">{matchRows}</div>
      </div>
    </div>
  );
}
