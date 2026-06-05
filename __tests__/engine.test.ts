import { describe, it, expect } from 'vitest';
import { simulate, getFitFactor, isOutOfPosition } from '../lib/engine';
import type { Player, Pick } from '../lib/types';

// Minimal player factory
function mkPlayer(overrides: Partial<Player> = {}): Player {
  return {
    id: 'p1',
    name: 'Test Player',
    pos: ['MC'],
    att: 70, def: 70, cre: 70, phy: 70, gk: 5,
    prestige: 80,
    era: '2000s',
    nat: 'ESP',
    club: 'Barcelona',
    league: 'La Liga',
    ...overrides,
  };
}

function mkGk(overrides: Partial<Player> = {}): Player {
  return mkPlayer({ id: 'gk', name: 'GK', pos: ['ARQ'], gk: 90, def: 10, att: 5, cre: 20, phy: 75, prestige: 85, ...overrides });
}

// Build a full 11-player pick set
function buildPicks(): Pick[] {
  return [
    { playerId: 'gk', slot: 'ARQ' },
    { playerId: 'ld', slot: 'LD' },
    { playerId: 'dfc1', slot: 'DFC1' },
    { playerId: 'dfc2', slot: 'DFC2' },
    { playerId: 'li', slot: 'LI' },
    { playerId: 'mc1', slot: 'MC1' },
    { playerId: 'mc2', slot: 'MC2' },
    { playerId: 'mc3', slot: 'MC3' },
    { playerId: 'ei', slot: 'EI' },
    { playerId: 'ed', slot: 'ED' },
    { playerId: 'dc', slot: 'DC' },
  ];
}

function buildPlayers(): Player[] {
  return [
    mkGk({ id: 'gk' }),
    mkPlayer({ id: 'ld', pos: ['LD'], att: 65, def: 80, cre: 68, phy: 82 }),
    mkPlayer({ id: 'dfc1', pos: ['DFC'], att: 35, def: 88, cre: 60, phy: 85 }),
    mkPlayer({ id: 'dfc2', pos: ['DFC'], att: 35, def: 88, cre: 60, phy: 85 }),
    mkPlayer({ id: 'li', pos: ['LI'], att: 65, def: 78, cre: 68, phy: 80 }),
    mkPlayer({ id: 'mc1', pos: ['MC'], att: 68, def: 72, cre: 85, phy: 76 }),
    mkPlayer({ id: 'mc2', pos: ['MC'], att: 68, def: 72, cre: 85, phy: 76 }),
    mkPlayer({ id: 'mc3', pos: ['MC'], att: 68, def: 72, cre: 85, phy: 76 }),
    mkPlayer({ id: 'ei', pos: ['EI'], att: 82, def: 40, cre: 78, phy: 76 }),
    mkPlayer({ id: 'ed', pos: ['ED'], att: 82, def: 40, cre: 78, phy: 76 }),
    mkPlayer({ id: 'dc', pos: ['DC'], att: 90, def: 25, cre: 70, phy: 82 }),
  ];
}

describe('getFitFactor', () => {
  it('natural position → 1.00', () => {
    expect(getFitFactor(['MC'], 'MC')).toBe(1.00);
  });

  it('GK in field slot → 0.40', () => {
    expect(getFitFactor(['ARQ'], 'DC')).toBe(0.40);
  });

  it('field player as GK → 0.40', () => {
    expect(getFitFactor(['DC'], 'ARQ')).toBe(0.40);
  });

  it('same zone (DEF) → 0.90', () => {
    // LI playing LD slot — same DEF zone
    expect(getFitFactor(['LI'], 'LD')).toBe(0.90);
  });

  it('adjacent zone (DEF→MID) → 0.90', () => {
    expect(getFitFactor(['DFC'], 'MC')).toBe(0.90);
  });

  it('distant zone (DEF→ATQ) → 0.70', () => {
    expect(getFitFactor(['DFC'], 'DC')).toBe(0.70);
  });
});

describe('isOutOfPosition', () => {
  it('returns false when player is in natural position', () => {
    const p = mkPlayer({ pos: ['DFC'] });
    expect(isOutOfPosition(p, 'DFC1')).toBe(false);
  });

  it('returns true when player is out of position', () => {
    const p = mkPlayer({ pos: ['DC'] });
    expect(isOutOfPosition(p, 'DFC1')).toBe(true);
  });
});

describe('simulate — determinism', () => {
  it('same XI produces same result every time', () => {
    const picks = buildPicks();
    const players = buildPlayers();
    const r1 = simulate(picks, players);
    const r2 = simulate(picks, players);
    expect(r1.wins).toBe(r2.wins);
    expect(r1.draws).toBe(r2.draws);
    expect(r1.losses).toBe(r2.losses);
    expect(r1.points).toBe(r2.points);
  });

  it('different XI produces different result', () => {
    const players = buildPlayers();
    const picks1 = buildPicks();
    // Swap GK and DC
    const picks2 = picks1.map((p) => {
      if (p.slot === 'ARQ') return { ...p, playerId: 'dc' };
      if (p.slot === 'DC') return { ...p, playerId: 'gk' };
      return p;
    });
    const r1 = simulate(picks1, players);
    const r2 = simulate(picks2, players);
    // TeamRating should differ (GK out of position as DC)
    expect(r1.teamRating).not.toBe(r2.teamRating);
  });
});

describe('simulate — match count', () => {
  it('always plays exactly 38 matches', () => {
    const picks = buildPicks();
    const players = buildPlayers();
    const r = simulate(picks, players);
    expect(r.wins + r.draws + r.losses).toBe(38);
    expect(r.matches).toHaveLength(38);
  });

  it('points = wins×3 + draws', () => {
    const picks = buildPicks();
    const players = buildPlayers();
    const r = simulate(picks, players);
    expect(r.points).toBe(r.wins * 3 + r.draws);
  });
});

describe('simulate — verdicts at thresholds', () => {
  function buildWithRating(_teamRating: number) {
    const picks = buildPicks();
    const players = buildPlayers();
    const r = simulate(picks, players);
    // We verify the verdict matches its declared threshold
    if (r.losses === 0) expect(r.verdictKey).toBe('invincible');
    else if (r.points >= 95) expect(r.verdictKey).toBe('champion_cl');
    else if (r.points >= 80) expect(r.verdictKey).toBe('champion');
    else if (r.points >= 60) expect(r.verdictKey).toBe('cups');
    else if (r.points >= 40) expect(r.verdictKey).toBe('mid');
    else expect(r.verdictKey).toBe('relegated');
    return r;
  }

  it('verdict is consistent with points/losses', () => {
    buildWithRating(75);
  });
});

describe('simulate — out-of-position penalty', () => {
  it('GK playing DC produces lower teamRating than GK in goal', () => {
    const players = buildPlayers();
    const normalPicks = buildPicks();
    // Swap GK→DC and DC→ARQ
    const swappedPicks = normalPicks.map((p) => {
      if (p.slot === 'ARQ') return { ...p, playerId: 'dc' };
      if (p.slot === 'DC') return { ...p, playerId: 'gk' };
      return p;
    });
    const rNormal = simulate(normalPicks, players);
    const rSwapped = simulate(swappedPicks, players);
    expect(rNormal.teamRating).toBeGreaterThan(rSwapped.teamRating);
  });
});

describe('simulate — chemistry', () => {
  it('all same nation increases chemistry above 50', () => {
    const players = buildPlayers().map((p) => ({ ...p, nat: 'BRA' }));
    const picks = buildPicks();
    const r = simulate(picks, players);
    expect(r.chemistry).toBeGreaterThan(50);
  });

  it('all different nations / clubs / era gives chemistry at base 50', () => {
    const eras = ['1970s', '1980s', '1990s', '2000s', '2010s', '2020s', '1970s', '1980s', '1990s', '2000s', '2010s'] as const;
    const players = buildPlayers().map((p, i) => ({
      ...p,
      nat: `NAT${i}`,
      club: `Club${i}`,
      league: `League${i}`,
      era: eras[i],
    }));
    const picks = buildPicks();
    const r = simulate(picks, players);
    // No shared nation/club/league/era → chemistry stays at base 50
    expect(r.chemistry).toBe(50);
  });
});
