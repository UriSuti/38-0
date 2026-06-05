'use client';

import Link from 'next/link';
import { useState } from 'react';

const HOW_TO = [
  { icon: '🎰', text: 'Una tragamonedas sortea Club + Época en cada una de las 11 rondas.' },
  { icon: '⚽', text: 'Elegís un jugador del pool y lo asignás a un puesto libre del 4-3-3.' },
  { icon: '🔒', text: 'Cada pick es IRREVERSIBLE. Usá tus 2 skips (club / época) con cuidado.' },
  { icon: '📊', text: 'Al completar el XI, simulamos 38 fechas con motor determinístico.' },
  { icon: '🏆', text: 'El santo grial: terminar INVENCIBLE (0 derrotas).' },
];

export default function Home() {
  const [showHow, setShowHow] = useState(false);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12 gap-8">
      {/* Title */}
      <div className="text-center">
        <h1 className="text-7xl font-black tracking-tighter leading-none">
          <span className="text-white">38</span>
          <span className="text-yellow-400">-0</span>
        </h1>
        <p className="mt-3 text-lg text-white/60 font-medium">
          ¿Podés armar el equipo invencible?
        </p>
      </div>

      {/* Tagline */}
      <p className="text-center text-white/80 max-w-xs leading-relaxed">
        Construí tu <span className="text-yellow-400 font-semibold">XI histórico</span> con leyendas
        del fútbol mundial y simulá una temporada completa de 38 fechas.
      </p>

      {/* CTA */}
      <Link
        href="/play"
        className="w-full max-w-xs bg-yellow-400 text-black font-black text-xl py-5 rounded-2xl text-center active:scale-95 transition-transform shadow-[0_0_30px_rgba(250,204,21,0.3)]"
      >
        JUGAR AHORA
      </Link>

      {/* How to play collapsible */}
      <div className="w-full max-w-xs">
        <button
          onClick={() => setShowHow(!showHow)}
          className="w-full text-sm text-white/50 flex items-center justify-center gap-2 py-2"
        >
          <span>¿Cómo se juega?</span>
          <span className={`transition-transform ${showHow ? 'rotate-180' : ''}`}>▾</span>
        </button>

        {showHow && (
          <div className="mt-3 flex flex-col gap-3 bg-white/5 rounded-2xl p-4 border border-white/10">
            {HOW_TO.map((item, i) => (
              <div key={i} className="flex gap-3 items-start">
                <span className="text-xl shrink-0">{item.icon}</span>
                <p className="text-sm text-white/70 leading-snug">{item.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <p className="text-center text-[10px] text-white/25 max-w-xs leading-relaxed">
        Proyecto independiente, sin afiliación ni respaldo de ninguna liga, club, federación o jugador.
        Ratings de elaboración propia, no derivados de FIFA/EA ni ningún dataset licenciado.
      </p>
    </main>
  );
}
