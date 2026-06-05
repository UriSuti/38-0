@AGENTS.md

# 38-0 — Contexto del proyecto

Juego web mobile-first de fútbol tipo "tragamonedas + simulador de temporada". El usuario arma un XI histórico en 11 rondas (cada ronda: sorteo Club+Época → elegir jugador → asignar puesto en 4-3-3). Al completar, simula 38 fechas determinísticamente. Sin backend, sin DB, todo en el cliente.

## Stack
- Next.js 16 App Router, React, TypeScript estricto, Tailwind CSS 4
- Deploy: Vercel. PWA instalable (manifest.json).
- Tests: Vitest (`npm test`)

## Archivos clave
- `lib/engine.ts` — motor puro: slotScore, fitFactor, chemistry, simulate(). NO tocar la fórmula sin correr los tests.
- `lib/types.ts` — tipos compartidos. SlotKey = ARQ|LD|DFC1|DFC2|LI|MC1|MC2|MC3|EI|ED|DC.
- `lib/rng.ts` — mulberry32 + FNV-1a. El resultado DEBE ser determinístico (mismo XI = mismo resultado siempre).
- `lib/encode.ts` — base64 url-safe para codificar XI en URL.
- `data/players.json` — ~100 jugadores con ratings INVENTADOS (no copiar FIFA/EA). Incluye clubsByEra para el sorteo.
- `app/play/page.tsx` — loop completo de 11 rondas (spin → candidatos → asignar).
- `app/result/page.tsx` — decodifica URL, corre simulate(), muestra resultado + share.
- `app/api/og/route.tsx` — edge runtime, genera PNG 1200×630 para OG/Twitter.

## Reglas importantes
- Los ratings de jugadores son ficticios. No usar datos de FIFA, EA, ni datasets licenciados.
- Sin escudos, fotos ni logos. Avatares = iniciales.
- Disclaimer visible: "Proyecto independiente, sin afiliación ni respaldo de ninguna liga, club, federación o jugador."
- El motor debe ser determinístico: mismo XI → mismo seed → mismo RNG → mismo resultado.
- TypeScript estricto. Antes de cambiar el motor, correr `npm test`.
