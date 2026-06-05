'use client';

import { useState } from 'react';
import type { Player, SlotKey } from '@/lib/types';
import { SLOT_POSITION } from '@/lib/types';
import { isOutOfPosition } from '@/lib/engine';

interface Props {
  slotKey: SlotKey;
  player?: Player;
  active?: boolean;
  empty?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export default function Slot({ slotKey, player, active, empty, onClick, size = 'md' }: Props) {
  const [bounce, setBounce] = useState(false);
  const posLabel = SLOT_POSITION[slotKey];
  const outOfPos = player ? isOutOfPosition(player, slotKey) : false;
  const initials = player
    ? player.name.split(' ').map((w) => w[0]).slice(0, 2).join('')
    : null;

  function handleClick() {
    if (!onClick) return;
    setBounce(true);
    setTimeout(() => setBounce(false), 400);
    onClick();
  }

  const sm = size === 'sm';

  return (
    <button
      onClick={handleClick}
      disabled={!onClick}
      className={[
        'flex flex-col items-center justify-center rounded-xl border-2 transition-all duration-200 touch-manipulation',
        sm ? 'w-10 h-10 text-[9px]' : 'w-14 h-14 text-[10px]',
        active
          ? 'border-yellow-400 bg-yellow-400/20 shadow-[0_0_12px_rgba(250,204,21,0.5)] animate-pulse'
          : empty && player === undefined
          ? 'border-dashed border-white/30 bg-white/5 hover:border-yellow-400/50'
          : player
          ? outOfPos
            ? 'border-orange-400/80 bg-orange-400/10'
            : 'border-green-400/60 bg-green-400/5'
          : 'border-white/20 bg-white/5',
        bounce ? 'scale-110' : 'scale-100',
      ].join(' ')}
    >
      {player ? (
        <>
          <span className={`font-bold text-white leading-none ${sm ? 'text-[10px]' : 'text-xs'}`}>
            {initials}
          </span>
          {!sm && (
            <span className={`leading-none mt-0.5 ${outOfPos ? 'text-orange-300' : 'text-white/50'}`}>
              {outOfPos ? '⚠' : posLabel}
            </span>
          )}
        </>
      ) : (
        <span className="text-white/30">{posLabel}</span>
      )}
    </button>
  );
}
