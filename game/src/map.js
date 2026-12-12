// map.js — the branching chart of rooms. Every road ends at the Admiral.
import { TUNING } from './config.js';

export const NODE_INFO = {
  battle: { icon: '⚔', label: 'Battle', color: '#d64545' },
  elite:  { icon: '☠', label: 'Elite', color: '#e8a13a' },
  rest:   { icon: '⚓', label: 'Rest', color: '#5fbf77' },
  shop:   { icon: '◉', label: 'Shop', color: '#f2c14e' },
  event:  { icon: '?', label: 'Mystery', color: '#9b6dd6' },
  boss:   { icon: '♛', label: 'BOSS', color: '#ff5a5a' },
};

// 8 floors of 3 rooms each, then one boss node. Edges connect a room to the
// rooms diagonally/straight ahead, so every run is a real route choice.
export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < TUNING.floors; f++) {
    const row = [];
    for (let i = 0; i < 3; i++) {
      let type;
      if (f === 0) type = 'battle';
      else if (f === TUNING.floors - 1) type = i === 1 ? 'rest' : rng.pick(['battle', 'shop']);
      else {
        const roll = rng.next();
        type = roll < 0.46 ? 'battle' : roll < 0.60 ? 'event' : roll < 0.72 ? 'rest'
             : roll < 0.84 ? 'shop' : (f >= 3 ? 'elite' : 'battle');
      }
      row.push({ id: `f${f}n${i}`, floor: f, col: i, type, next: [] });
    }
    floors.push(row);
  }
  for (let f = 0; f < TUNING.floors - 1; f++) {
    for (const node of floors[f]) {
      for (const dc of [-1, 0, 1]) {
        const c = node.col + dc;
        if (c >= 0 && c < 3 && (dc === 0 || rng.chance(0.72))) node.next.push(floors[f + 1][c].id);
      }
      if (!node.next.length) node.next.push(floors[f + 1][node.col].id);
    }
    // guarantee every room above is reachable from somewhere
    for (const above of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(above.id))) {
        floors[f][above.col].next.push(above.id);
      }
    }
  }
  const boss = { id: 'boss', floor: TUNING.floors, col: 1, type: 'boss', next: [] };
  for (const node of floors[TUNING.floors - 1]) node.next = ['boss'];
  return { floors, boss, byId: Object.fromEntries([...floors.flat(), boss].map((n) => [n.id, n])) };
}

// Which nodes may the captain sail to right now?
export function reachableNodes(G) {
  if (!G.map) return [];
  if (G.nodeId === null) return G.map.floors[0];
  const cur = G.map.byId[G.nodeId];
  return cur.next.map((id) => G.map.byId[id]);
}
