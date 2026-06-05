'use client';

import { useEffect, useRef, useState } from 'react';

interface Props {
  club: string;
  era: string;
  spinning: boolean;
  onDone?: () => void;
}

const SPIN_DURATION = 1800; // ms

export default function SlotMachine({ club, era, spinning, onDone }: Props) {
  const [displayClub, setDisplayClub] = useState(club);
  const [displayEra, setDisplayEra] = useState(era);
  const [animating, setAnimating] = useState(false);
  const frameRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startRef = useRef<number>(0);

  const FAKE_CLUBS = ['Real Madrid', 'Barcelona', 'Bayern Munich', 'Juventus', 'AC Milan', 'Arsenal', 'Liverpool', 'Ajax', 'PSG', 'Chelsea'];
  const FAKE_ERAS = ['1970s', '1980s', '1990s', '2000s', '2010s', '2020s'];

  useEffect(() => {
    if (!spinning) return;

    setAnimating(true);
    startRef.current = Date.now();

    // Vibration feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([30, 50, 30]);
    }

    // Audio click
    playClick();

    let tick = 0;
    function frame() {
      const elapsed = Date.now() - startRef.current;
      const progress = Math.min(elapsed / SPIN_DURATION, 1);
      // Ease out: updates get less frequent near end
      const interval = 60 + progress * 200;

      setDisplayClub(FAKE_CLUBS[tick % FAKE_CLUBS.length]);
      setDisplayEra(FAKE_ERAS[tick % FAKE_ERAS.length]);
      tick++;

      if (elapsed < SPIN_DURATION) {
        frameRef.current = setTimeout(frame, interval);
      } else {
        setDisplayClub(club);
        setDisplayEra(era);
        setAnimating(false);
        playDing();
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(80);
        }
        onDone?.();
      }
    }

    frameRef.current = setTimeout(frame, 60);
    return () => { if (frameRef.current) clearTimeout(frameRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning]);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="flex gap-3 w-full">
        <Drum value={displayClub} animating={animating} label="CLUB" />
        <Drum value={displayEra} animating={animating} label="ÉPOCA" />
      </div>
    </div>
  );
}

function Drum({ value, animating, label }: { value: string; animating: boolean; label: string }) {
  return (
    <div className="flex-1 rounded-2xl bg-black/50 border border-white/10 overflow-hidden">
      <div className="text-[9px] text-white/40 text-center py-1 uppercase tracking-widest">{label}</div>
      <div
        className={[
          'text-center py-3 px-2 text-white font-bold text-base leading-tight min-h-[52px] flex items-center justify-center',
          animating ? 'blur-[1px] opacity-70' : 'blur-0 opacity-100',
          'transition-all duration-150',
        ].join(' ')}
      >
        {value}
      </div>
    </div>
  );
}

// Tiny Web Audio API sounds
function playClick() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(220, ctx.currentTime);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.08);
  } catch { /* noop */ }
}

function playDing() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  } catch { /* noop */ }
}
