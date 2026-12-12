// state.js — one mutable game state object every module reads and writes.
import { TUNING } from './config.js';
import { STARTER_DECK, makeCard } from './cards.js';
import { makeRng } from './random.js';
import { generateMap } from './map.js';

export const G = {
  screen: 'title',          // title | map | combat | reward | rest | shop | event | upgrade | over | victory
  rng: makeRng(1),
  seed: 1,
  time: 0,
  mouse: { x: 0, y: 0 },
  buttons: [],              // rebuilt every frame by render: {x,y,w,h,label,action,disabled,style}
  cardRects: [],            // hand card hit-boxes
  enemyRects: [],
  floaters: [],             // floating damage numbers
  particles: [],
  banner: '', bannerT: 0,
  shake: 0,
  log: [],
  // run
  hp: TUNING.playerHp, maxHp: TUNING.playerHp, gold: TUNING.startGold,
  deck: [], map: null, floor: -1, nodeId: null, visited: [],
  stats: null,
  // combat
  enemies: [], hand: [], drawPile: [], discardPile: [], exhaustPile: [],
  energy: 0, maxEnergy: 3, block: 0, strength: 0, dex: 0, lantern: false,
  pWeak: 0, pVuln: 0, pPoison: 0, turn: 0, selected: -1, busy: false,
  nodeType: 'battle', rewardCards: [], rewardGold: 0, shopCards: [], event: null,
  message: '',
};

export function newRun(seed) {
  G.seed = seed;
  G.rng = makeRng(seed);
  G.hp = G.maxHp = TUNING.playerHp;
  G.gold = TUNING.startGold;
  G.deck = STARTER_DECK.map((id) => makeCard(id));
  G.map = generateMap(G.rng);
  G.floor = -1; G.nodeId = null; G.visited = [];
  G.stats = { battles: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0, elites: 0 };
  G.log = [];
  G.screen = 'map';
  say('The tide is rising, Captain. Chart a course.');
}

export function say(msg) {
  G.message = msg;
  G.log.unshift(msg);
  if (G.log.length > 5) G.log.pop();
}

export function banner(text) { G.banner = text; G.bannerT = 1.6; }

export function floater(x, y, text, color = '#fff', size = 30) {
  G.floaters.push({ x, y, text, color, size, t: 0, life: 1.1 });
}

export function burst(x, y, color, n = 16, speed = 220) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.9);
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: 0.5 + Math.random() * 0.5, color, r: 2 + Math.random() * 4 });
  }
}

export function tickFx(dt) {
  G.time += dt;
  if (G.bannerT > 0) G.bannerT -= dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 26);
  for (const f of G.floaters) { f.t += dt; f.y -= dt * 46; }
  G.floaters = G.floaters.filter((f) => f.t < f.life);
  for (const p of G.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  G.particles = G.particles.filter((p) => p.t < p.life);
}
