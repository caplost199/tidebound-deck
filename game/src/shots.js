// shots.js — deterministic screenshot staging (?shot=cover|map|reward|boss&seed=N).
// Each shot builds a real mid-run state from the game's own systems, then freezes
// animation time so the render is stable. Nothing is faked: same code, same draw.
import { G, newRun, say } from './state.js';
import { makeCard } from './cards.js';
import { startCombat, rollRewardCards } from './combat.js';

export function stageShot(name, seed) {
  newRun(seed);
  // A believable mid-run deck: drafted cards on top of the starters.
  G.deck.push(makeCard('broadside'), makeCard('barnacle'), makeCard('orders'),
    makeCard('whirlpool'), makeCard('rigging'), makeCard('harpoon', true));
  G.gold = 137;
  G.stats.battles = 4; G.stats.cardsPlayed = 31; G.stats.damageDealt = 214;

  if (name === 'map') {
    // Sail three rooms so the chart shows a travelled road and open choices.
    const path = [G.map.floors[0][1], null, null];
    path[1] = G.map.byId[path[0].next[0]];
    path[2] = G.map.byId[path[1].next[path[1].next.length - 1]];
    for (const node of path) { G.visited.push(node.id); G.nodeId = node.id; G.floor = node.floor; }
    G.hp = 51;
    G.screen = 'map';
  } else if (name === 'reward') {
    G.floor = 3; G.hp = 44;
    G.rewardGold = 27;
    G.rewardCards = [makeCard('anchor'), makeCard('stormlantern'), makeCard('grapeshot')];
    G.screen = 'reward';
  } else if (name === 'boss') {
    G.floor = 8; G.nodeType = 'boss'; G.hp = 58;
    startCombat('boss');
    G.enemies[0].hp = 142;
    G.enemies[0].intent = { k: 'attack', dmg: 8, hits: 3 };
    G.hand = [makeCard('anchor'), makeCard('rigging'), makeCard('barnacle'),
      makeCard('tidesurge'), makeCard('slash', true)];
    G.energy = 3; G.block = 8; G.strength = 2;
    G.drawPile = G.deck.slice(0, 7).map((c) => ({ ...c }));
    G.discardPile = G.deck.slice(7, 12).map((c) => ({ ...c }));
    say('Block, rot him, or Anchor Drop?');
  } else { // cover: a rich three-enemy boarding action
    G.floor = 4; G.nodeType = 'battle'; G.hp = 54;
    startCombat('battle');
    // Force the readable trio: attacker, blocker, multi-hitter.
    const trio = [
      { id: 'brute', name: 'Barnacle Brute', kind: 'brute', scale: 1.25, hp: 41, maxHp: 62, intent: { k: 'attack', dmg: 13 } },
      { id: 'crab', name: 'Reef Crab', kind: 'crab', scale: 1.05, hp: 30, maxHp: 45, intent: { k: 'block', amt: 9 } },
      { id: 'monkey', name: 'Powder Monkey', kind: 'monkey', scale: 0.9, hp: 22, maxHp: 30, intent: { k: 'attack', dmg: 4, hits: 3 } },
    ];
    G.enemies = trio.map((t, i) => ({
      ...t, elite: false, boss: false, block: i === 1 ? 6 : 0, strength: 0,
      vuln: i === 0 ? 2 : 0, weak: 0, poison: i === 0 ? 3 : 0,
      moves: [t.intent], moveIdx: 0, flash: 0, slot: i,
    }));
    G.hand = [makeCard('broadside'), makeCard('rigging'), makeCard('barnacle'),
      makeCard('riptide'), makeCard('orders')];
    G.energy = 3; G.maxEnergy = 3; G.block = 9; G.turn = 3;
    G.drawPile = G.deck.slice(0, 9).map((c) => ({ ...c }));
    G.discardPile = G.deck.slice(9, 15).map((c) => ({ ...c }));
    say('Brute hits for 13, Monkey throws 4×3 — your 9 Block will not cover both. Choose!');
  }
  G.bannerT = 0;
  G.floaters = []; G.particles = []; G.shake = 0;
  G.mouse = { x: -100, y: -100 };
  G.time = 2.4; // fixed animation phase for a stable render
}
