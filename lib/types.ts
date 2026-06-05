export type Position = 'ARQ' | 'LD' | 'DFC' | 'LI' | 'MC' | 'MCO' | 'EI' | 'ED' | 'DC';
export type Era = '1970s' | '1980s' | '1990s' | '2000s' | '2010s' | '2020s';

export interface Player {
  id: string;
  name: string;
  pos: Position[];
  att: number;
  def: number;
  cre: number;
  phy: number;
  gk: number;
  prestige: number;
  era: Era;
  nat: string;
  club: string;
  league: string;
}

// Each formation slot has a unique key
export type SlotKey = 'ARQ' | 'LD' | 'DFC1' | 'DFC2' | 'LI' | 'MC1' | 'MC2' | 'MC3' | 'EI' | 'ED' | 'DC';

export const ALL_SLOTS: SlotKey[] = ['ARQ', 'LD', 'DFC1', 'DFC2', 'LI', 'MC1', 'MC2', 'MC3', 'EI', 'ED', 'DC'];

// Maps a SlotKey to the position type it requires
export const SLOT_POSITION: Record<SlotKey, Position> = {
  ARQ: 'ARQ',
  LD: 'LD',
  DFC1: 'DFC',
  DFC2: 'DFC',
  LI: 'LI',
  MC1: 'MC',
  MC2: 'MC',
  MC3: 'MC',
  EI: 'EI',
  ED: 'ED',
  DC: 'DC',
};

export interface Pick {
  playerId: string;
  slot: SlotKey;
}

export interface TeamData {
  picks: Pick[];
}

export interface SlotMachineDraw {
  club: string;
  era: Era;
}

export interface GameState {
  picks: Pick[];
  currentRound: number; // 0–10
  phase: 'spin' | 'candidates' | 'assigning' | 'done';
  currentDraw: SlotMachineDraw | null;
  candidates: Player[];
  selectedPlayer: Player | null;
  skipsClub: number;
  skipsEra: number;
}

export interface LineScores {
  def: number;
  med: number;
  atq: number;
}

export interface SimResult {
  wins: number;
  draws: number;
  losses: number;
  points: number;
  gf: number;
  gc: number;
  verdict: string;
  verdictKey: 'invincible' | 'champion_cl' | 'champion' | 'cups' | 'mid' | 'relegated';
  teamRating: number;
  def: number;
  med: number;
  atq: number;
  chemistry: number;
  matches: ('W' | 'D' | 'L')[];
  mvpId: string;
  weakLinkId: string;
  slotScores: Record<SlotKey, number>;
}
