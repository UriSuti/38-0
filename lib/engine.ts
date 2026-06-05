import { mulberry32, hashString } from './rng';
import type { Player, Pick, SlotKey, SimResult, LineScores } from './types';
import { SLOT_POSITION } from './types';

// Attribute weights per slot/position type
const WEIGHTS: Record<string, { att?: number; def?: number; cre?: number; phy?: number; gk?: number }> = {
  ARQ: { gk: 0.80, phy: 0.10, cre: 0.10 },
  DFC: { def: 0.60, phy: 0.30, cre: 0.10 },
  LD:  { def: 0.35, phy: 0.30, cre: 0.20, att: 0.15 },
  LI:  { def: 0.35, phy: 0.30, cre: 0.20, att: 0.15 },
  MC:  { def: 0.25, phy: 0.15, cre: 0.40, att: 0.20 },
  MCO: { def: 0.10, phy: 0.10, cre: 0.45, att: 0.35 },
  EI:  { def: 0.05, phy: 0.25, cre: 0.25, att: 0.45 },
  ED:  { def: 0.05, phy: 0.25, cre: 0.25, att: 0.45 },
  DC:  { def: 0.05, phy: 0.20, cre: 0.15, att: 0.60 },
};

// Zone grouping for fit factor: 0=GK, 1=DEF, 2=MID, 3=ATQ
const ZONE: Record<string, number> = {
  ARQ: 0,
  LD: 1, DFC: 1, LI: 1,
  MC: 2, MCO: 2,
  EI: 3, ED: 3, DC: 3,
};

export function getFitFactor(playerPositions: string[], slotType: string): number {
  if (playerPositions.includes(slotType)) return 1.00;
  const isGkSlot = slotType === 'ARQ';
  const isGkPlayer = playerPositions.includes('ARQ');
  if (isGkSlot || isGkPlayer) return 0.40;

  const slotZone = ZONE[slotType] ?? 1;
  let minDist = Infinity;
  for (const pos of playerPositions) {
    const z = ZONE[pos];
    if (z !== undefined && z !== 0) {
      minDist = Math.min(minDist, Math.abs(z - slotZone));
    }
  }
  return minDist <= 1 ? 0.90 : 0.70;
}

function slotScore(player: Player, slot: SlotKey): number {
  const posType = SLOT_POSITION[slot] as string;
  const weights = WEIGHTS[posType] ?? WEIGHTS.MC;
  const base =
    (weights.att ?? 0) * player.att +
    (weights.def ?? 0) * player.def +
    (weights.cre ?? 0) * player.cre +
    (weights.phy ?? 0) * player.phy +
    (weights.gk  ?? 0) * player.gk;
  const fit = getFitFactor(player.pos, posType);
  return base * fit * (0.92 + player.prestige / 600);
}

// Adjacency pairs in 4-3-3 (each pair once)
const ADJACENCY: [SlotKey, SlotKey][] = [
  ['ARQ', 'LD'], ['ARQ', 'DFC1'], ['ARQ', 'DFC2'], ['ARQ', 'LI'],
  ['LD', 'DFC1'], ['LD', 'MC1'],
  ['DFC1', 'DFC2'], ['DFC1', 'MC1'], ['DFC1', 'MC2'],
  ['DFC2', 'LI'], ['DFC2', 'MC2'], ['DFC2', 'MC3'],
  ['LI', 'MC3'],
  ['MC1', 'MC2'], ['MC1', 'EI'],
  ['MC2', 'MC3'], ['MC2', 'EI'], ['MC2', 'ED'], ['MC2', 'DC'],
  ['MC3', 'ED'],
  ['EI', 'DC'], ['ED', 'DC'],
];

function calcChemistry(playerMap: Map<SlotKey, Player>): number {
  let bonus = 0;
  for (const [a, b] of ADJACENCY) {
    const pa = playerMap.get(a);
    const pb = playerMap.get(b);
    if (!pa || !pb) continue;
    if (pa.nat === pb.nat) bonus += 3;
    if (pa.club === pb.club) bonus += 3;
    if (pa.era === pb.era) bonus += 2;
    if (pa.league === pb.league) bonus += 1;
  }
  return Math.max(0, Math.min(100, 50 + bonus));
}

export function simulate(picks: Pick[], players: Player[]): SimResult {
  const playerById = new Map(players.map((p) => [p.id, p]));
  const playerMap = new Map<SlotKey, Player>();
  const scores: Record<string, number> = {};

  for (const pick of picks) {
    const p = playerById.get(pick.playerId);
    if (!p) continue;
    playerMap.set(pick.slot, p);
    scores[pick.slot] = slotScore(p, pick.slot);
  }

  const get = (slot: SlotKey) => scores[slot] ?? 0;

  const DEF = (get('ARQ') + get('LD') + get('DFC1') + get('DFC2') + get('LI')) / 5;
  const MED = (get('MC1') + get('MC2') + get('MC3')) / 3;
  const ATQ = (get('EI') + get('ED') + get('DC')) / 3;

  const chemistry = calcChemistry(playerMap);

  const mean = (DEF + MED + ATQ) / 3;
  const spread = Math.max(DEF, MED, ATQ) - Math.min(DEF, MED, ATQ);
  const balancePenalty = Math.min(spread * 0.15, 12);

  const teamRating = Math.max(
    0,
    Math.min(100, 0.30 * DEF + 0.35 * MED + 0.35 * ATQ + (chemistry - 50) * 0.10 - balancePenalty),
  );
  void mean;

  const strength = (teamRating - 62) / 7;
  const pWin = 1 / (1 + Math.exp(-strength));
  const pDraw = 0.22 * (1 - Math.abs(pWin - 0.5) * 2) * 0.9;

  // Deterministic seed from sorted player IDs
  const sortedIds = picks.map((p) => p.playerId).sort().join(',');
  const seed = hashString(sortedIds);
  const rng = mulberry32(seed);

  let wins = 0, draws = 0, losses = 0;
  const matches: ('W' | 'D' | 'L')[] = [];
  for (let i = 0; i < 38; i++) {
    const r = rng();
    if (r < pWin) { wins++; matches.push('W'); }
    else if (r < pWin + pDraw) { draws++; matches.push('D'); }
    else { losses++; matches.push('L'); }
  }

  const points = wins * 3 + draws;
  const gf = Math.round(38 * (0.6 + ATQ / 55));
  const gc = Math.round(38 * (1.6 - DEF / 70));

  let verdict: string;
  let verdictKey: SimResult['verdictKey'];
  if (losses === 0) { verdict = '¡INVENCIBLE!'; verdictKey = 'invincible'; }
  else if (points >= 95) { verdict = 'Campeón + Champions'; verdictKey = 'champion_cl'; }
  else if (points >= 80) { verdict = 'Campeón'; verdictKey = 'champion'; }
  else if (points >= 60) { verdict = 'Clasifica a copas'; verdictKey = 'cups'; }
  else if (points >= 40) { verdict = 'Mitad de tabla'; verdictKey = 'mid'; }
  else { verdict = 'Descenso 💀'; verdictKey = 'relegated'; }

  // MVP = highest slot score; weak link = lowest
  const entries = Object.entries(scores) as [SlotKey, number][];
  entries.sort((a, b) => b[1] - a[1]);
  const mvpSlot = entries[0]?.[0] as SlotKey;
  const weakSlot = entries[entries.length - 1]?.[0] as SlotKey;
  const mvpId = playerMap.get(mvpSlot)?.id ?? '';
  const weakLinkId = playerMap.get(weakSlot)?.id ?? '';

  return {
    wins, draws, losses, points, gf, gc,
    verdict, verdictKey,
    teamRating: Math.round(teamRating * 10) / 10,
    def: Math.round(DEF * 10) / 10,
    med: Math.round(MED * 10) / 10,
    atq: Math.round(ATQ * 10) / 10,
    chemistry,
    matches,
    mvpId, weakLinkId,
    slotScores: scores as Record<SlotKey, number>,
  };
}

export function isOutOfPosition(player: Player, slot: SlotKey): boolean {
  const posType = SLOT_POSITION[slot] as string;
  return !player.pos.includes(posType as never);
}
