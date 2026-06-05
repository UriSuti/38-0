# 38-0 — ¿Podés irte invicto?

Juego web mobile-first de fútbol. Armás un XI histórico con leyendas del mundo usando una tragamonedas que sortea Club + Época en cada ronda. Al completar los 11 jugadores, el motor simula 38 fechas de manera determinística y te devuelve un récord V-E-D. El santo grial: 0 derrotas.

## Stack

- **Next.js 16 (App Router)** + React + TypeScript + Tailwind CSS
- **Sin backend ni base de datos** — toda la lógica corre en el cliente
- **Deploy:** Vercel (PWA instalable)
- **Share:** el XI se codifica en la URL (base64); el link reproduce el resultado exacto
- **OG image:** `/api/og` genera un PNG 1200×630 con el resultado via `@vercel/og`
- **Analytics:** PostHog (opcional, detrás de env var)

## Arrancar localmente

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev      # servidor de desarrollo
npm run build    # build de producción
npm run test     # 16 tests unitarios del motor
```

## Variables de entorno (opcionales)

```
NEXT_PUBLIC_POSTHOG_KEY=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
```

Sin ellas el juego funciona igual; solo no registra analytics.

## Estructura

```
/lib/engine.ts       Motor de simulación (determinístico, testeable)
/lib/encode.ts       Codificación URL ↔ XI (base64 url-safe)
/lib/rng.ts          Mulberry32 + hash FNV-1a
/data/players.json   ~100 jugadores históricos con ratings propios
/components/         UI: SlotMachine, PlayerCard, Pitch, Slot, ResultCard, Confetti
/app/                Rutas: / (home), /play, /result, /share, /api/og
```

## Modelo de evaluación

El motor aplica pesos por puesto (ARQ, DFC, LD/LI, MC, MCO, EI/ED, DC), penalización por jugar fuera de posición (`fitFactor`), química entre pares adyacentes y penalización de balance entre líneas. La simulación de 38 fechas usa `mulberry32` con seed derivado del XI, garantizando determinismo total.

## Disclaimer

Proyecto independiente, sin afiliación ni respaldo de ninguna liga, club, federación o jugador. Los ratings son de elaboración propia y no derivan de FIFA, EA Sports ni ningún dataset licenciado.
# 38-0
