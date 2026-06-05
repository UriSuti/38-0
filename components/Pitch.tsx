'use client';

import type { Player, SlotKey } from '@/lib/types';
import { ALL_SLOTS } from '@/lib/types';
import Slot from './Slot';

interface Props {
  playerMap: Map<SlotKey, Player>;
  activeSlot?: SlotKey | null;
  onSlotClick?: (slot: SlotKey) => void;
  size?: 'sm' | 'md';
}

// Visual layout rows for 4-3-3
const ROWS: SlotKey[][] = [
  ['EI', 'DC', 'ED'],
  ['MC1', 'MC2', 'MC3'],
  ['LD', 'DFC1', 'DFC2', 'LI'],
  ['ARQ'],
];

export default function Pitch({ playerMap, activeSlot, onSlotClick, size = 'md' }: Props) {
  const filledSlots = new Set(playerMap.keys());
  const emptySlots = new Set(ALL_SLOTS.filter((s) => !filledSlots.has(s)));

  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-green-900/30 border border-green-700/30 p-3">
      {/* Pitch markings */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute top-1/2 left-0 right-0 h-px bg-white" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border border-white" />
      </div>

      <div className="relative flex flex-col gap-3">
        {ROWS.map((row, ri) => (
          <div key={ri} className="flex justify-around gap-1">
            {row.map((slot) => (
              <Slot
                key={slot}
                slotKey={slot}
                player={playerMap.get(slot)}
                active={activeSlot === slot}
                empty={emptySlots.has(slot)}
                onClick={
                  onSlotClick && emptySlots.has(slot) && activeSlot !== null
                    ? () => onSlotClick(slot)
                    : undefined
                }
                size={size}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Round counter */}
      <div className="mt-2 text-center text-xs text-white/40">
        {filledSlots.size}/11 jugadores
      </div>
    </div>
  );
}
