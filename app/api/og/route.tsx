import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

const VERDICT_COLORS: Record<string, string> = {
  invincible: '#facc15',
  champion_cl: '#6366f1',
  champion: '#22c55e',
  cups: '#06b6d4',
  mid: '#9ca3af',
  relegated: '#dc2626',
};

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const rec = searchParams.get('rec') ?? '?-?-?';
  const v = searchParams.get('v') ? decodeURIComponent(searchParams.get('v')!) : 'Resultado';
  const vkey = searchParams.get('vkey') ?? 'mid';
  const rating = searchParams.get('rating') ?? '—';

  const accentColor = VERDICT_COLORS[vkey] ?? '#facc15';
  const [wins, draws, losses] = rec.split('-');

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          background: '#0a0a0a',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background glow */}
        <div
          style={{
            position: 'absolute',
            width: 600,
            height: 600,
            borderRadius: '50%',
            background: accentColor,
            opacity: 0.06,
            filter: 'blur(120px)',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />

        {/* Title */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 24 }}>
          <span style={{ fontSize: 72, fontWeight: 900, color: 'white' }}>38</span>
          <span style={{ fontSize: 72, fontWeight: 900, color: accentColor }}>-0</span>
        </div>

        {/* Verdict */}
        <div
          style={{
            fontSize: 52,
            fontWeight: 900,
            color: accentColor,
            marginBottom: 32,
            textAlign: 'center',
            padding: '8px 32px',
            border: `3px solid ${accentColor}`,
            borderRadius: 16,
          }}
        >
          {v}
        </div>

        {/* Record */}
        <div style={{ display: 'flex', gap: 48, marginBottom: 24 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 72, fontWeight: 900, color: '#22c55e' }}>{wins}</div>
            <div style={{ fontSize: 20, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>VICTORIAS</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 72, fontWeight: 900, color: '#facc15' }}>{draws}</div>
            <div style={{ fontSize: 20, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>EMPATES</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 72, fontWeight: 900, color: '#ef4444' }}>{losses}</div>
            <div style={{ fontSize: 20, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>DERROTAS</div>
          </div>
        </div>

        {/* Rating */}
        {rating !== '—' && (
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 22 }}>
            Rating del equipo: <span style={{ color: 'white', fontWeight: 700 }}>{rating}</span>
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            color: 'rgba(255,255,255,0.2)',
            fontSize: 18,
          }}
        >
          38-0 · ¿Podés irte invicto?
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
