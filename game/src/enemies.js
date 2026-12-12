// enemies.js — the drowned things that board your ship, and what they intend to do.
// Intent kinds: attack (dmg x hits), block, buff (strength), debuff (weak/vuln on you), poison.
export const ENEMIES = {
  sailor:   { name: 'Drowned Sailor', hp: 34, kind: 'sailor', scale: 1.0,
    moves: [{ k: 'attack', dmg: 7 }, { k: 'attack', dmg: 9 }, { k: 'block', amt: 7 }] },
  crab:     { name: 'Reef Crab', hp: 42, kind: 'crab', scale: 1.05,
    moves: [{ k: 'block', amt: 9 }, { k: 'attack', dmg: 8 }, { k: 'attack', dmg: 5, hits: 2 }] },
  wraith:   { name: 'Lantern Wraith', hp: 30, kind: 'wraith', scale: 1.0,
    moves: [{ k: 'debuff', weak: 2 }, { k: 'attack', dmg: 11 }, { k: 'attack', dmg: 6, hits: 2 }] },
  monkey:   { name: 'Powder Monkey', hp: 28, kind: 'monkey', scale: 0.9,
    moves: [{ k: 'attack', dmg: 4, hits: 3 }, { k: 'buff', str: 2 }, { k: 'attack', dmg: 8 }] },
  brute:    { name: 'Barnacle Brute', hp: 58, kind: 'brute', scale: 1.25,
    moves: [{ k: 'attack', dmg: 13 }, { k: 'block', amt: 12 }, { k: 'attack', dmg: 16 }] },
  siren:    { name: 'Pale Siren', hp: 38, kind: 'siren', scale: 1.05,
    moves: [{ k: 'debuff', vuln: 2 }, { k: 'attack', dmg: 10 }, { k: 'poison', amt: 3 }] },
  // Elites
  cartographer: { name: 'The Cartographer', hp: 92, kind: 'wraith', scale: 1.35, elite: true,
    moves: [{ k: 'debuff', weak: 2, vuln: 1 }, { k: 'attack', dmg: 8, hits: 2 }, { k: 'buff', str: 3 }, { k: 'attack', dmg: 18 }] },
  widow:    { name: "Captain's Widow", hp: 84, kind: 'siren', scale: 1.3, elite: true,
    moves: [{ k: 'poison', amt: 4 }, { k: 'attack', dmg: 12 }, { k: 'block', amt: 14 }, { k: 'attack', dmg: 7, hits: 3 }] },
  // Boss
  admiral:  { name: 'ADMIRAL OF THE DEEP', hp: 185, kind: 'admiral', scale: 1.45, boss: true,
    moves: [{ k: 'attack', dmg: 14 }, { k: 'debuff', vuln: 2, weak: 1 }, { k: 'attack', dmg: 8, hits: 3 },
            { k: 'buff', str: 3 }, { k: 'attack', dmg: 24 }, { k: 'block', amt: 20 }] },
};

const NORMAL = ['sailor', 'crab', 'wraith', 'monkey', 'brute', 'siren'];
const ELITES = ['cartographer', 'widow'];

// Pick a boarding party sized to the floor you are on.
export function encounterFor(rng, floor, nodeType) {
  if (nodeType === 'boss') return ['admiral'];
  if (nodeType === 'elite') return [rng.pick(ELITES)];
  const count = floor <= 1 ? rng.int(1, 2) : floor <= 4 ? 2 : rng.int(2, 3);
  const party = [];
  for (let i = 0; i < count; i++) {
    const pool = floor <= 1 ? NORMAL.slice(0, 4) : NORMAL;
    party.push(rng.pick(pool));
  }
  return party;
}

export function intentLabel(move, strength = 0) {
  if (move.k === 'attack') {
    const d = move.dmg + strength;
    return move.hits > 1 ? `ATK ${d}×${move.hits}` : `ATK ${d}`;
  }
  if (move.k === 'block') return `BLOCK ${move.amt}`;
  if (move.k === 'buff') return `BUFF +${move.str} STR`;
  if (move.k === 'poison') return `ROT ${move.amt}`;
  const parts = [];
  if (move.weak) parts.push(`WEAK ${move.weak}`);
  if (move.vuln) parts.push(`VULN ${move.vuln}`);
  return parts.join(' + ') || 'CURSE';
}
export const INTENT_COLOR = { attack: '#d64545', block: '#4fa3e3', buff: '#9b6dd6', debuff: '#e8a13a', poison: '#5fbf77' };
