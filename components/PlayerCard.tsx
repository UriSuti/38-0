'use client';

import type { Player } from '@/lib/types';

interface Props {
  player: Player;
  selected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

const POS_COLOR: Record<string, string> = {
  ARQ: 'bg-yellow-500',
  LD: 'bg-blue-500', DFC: 'bg-blue-500', LI: 'bg-blue-500',
  MC: 'bg-green-500', MCO: 'bg-emerald-500',
  EI: 'bg-orange-500', ED: 'bg-orange-500', DC: 'bg-red-500',
};

export default function PlayerCard({ player, selected, onClick, disabled }: Props) {
  const initials = player.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('');
  const mainPos = player.pos[0];
  const dotColor = POS_COLOR[mainPos] ?? 'bg-gray-400';

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={[
        'relative flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all duration-150 w-full',
        'active:scale-95 touch-manipulation',
        selected
          ? 'border-yellow-400 bg-yellow-400/10 shadow-[0_0_0_3px_rgba(250,204,21,0.4)]'
          : 'border-white/10 bg-white/5 hover:border-white/30',
        disabled ? 'opacity-40 pointer-events-none' : '',
      ].join(' ')}
    >
      {/* Avatar */}
      <div className="relative w-14 h-14 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
        <span className="text-xl font-bold text-white/70 select-none">{initials}</span>
        {/* position badge */}
        <span className={`absolute bottom-0 right-0 w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-white ${dotColor}`}>
          {mainPos.slice(0, 2)}
        </span>
      </div>

      {/* Name */}
      <span className="text-white text-sm font-semibold text-center leading-tight line-clamp-2">
        {player.name}
      </span>

      {/* Stats row */}
      <div className="flex gap-2 text-[10px] text-white/60 font-mono">
        <span>⚡{player.att}</span>
        <span>🛡{player.def}</span>
        <span>✨{player.cre}</span>
      </div>

      {/* Era + prestige */}
      <div className="flex items-center gap-1">
        <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full text-white/50">{player.era}</span>
        <span className="text-[10px] text-yellow-400/80 font-bold">★{player.prestige}</span>
      </div>

      {selected && (
        <div className="absolute top-1 right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
          <span className="text-black text-xs font-bold">✓</span>
        </div>
      )}
    </button>
  );
}
