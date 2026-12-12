// combat.js — turn-based boarding actions: play cards, read intents, survive.
import { G, say, banner, floater, burst } from './state.js';
import { CARDS, REWARD_POOL, makeCard, cardName } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';
import { TUNING } from './config.js';
import { sfx } from './audio.js';

export function enterNode(node) {
  G.nodeId = node.id;
  G.floor = node.floor;
  G.visited.push(node.id);
  G.nodeType = node.type;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'rest') { G.screen = 'rest'; say('A quiet cove. The crew breathes again.'); }
  else if (node.type === 'shop') openShop();
  else if (node.type === 'event') openEvent();
}

export function startCombat(nodeType) {
  const ids = encounterFor(G.rng, G.floor, nodeType);
  const hpScale = 1 + Math.max(0, G.floor) * 0.07;
  G.enemies = ids.map((id, i) => {
    const d = ENEMIES[id];
    const hp = Math.round(d.hp * (d.boss || d.elite ? 1 : hpScale));
    return {
      id, name: d.name, kind: d.kind, scale: d.scale, elite: !!d.elite, boss: !!d.boss,
      hp, maxHp: hp, block: 0, strength: 0, vuln: 0, weak: 0, poison: 0,
      moves: d.moves, moveIdx: G.rng.int(0, d.moves.length - 1), flash: 0, slot: i,
    };
  });
  for (const e of G.enemies) e.intent = e.moves[e.moveIdx];
  G.drawPile = G.rng.shuffle(G.deck.map((c) => ({ ...c })));
  G.hand = []; G.discardPile = []; G.exhaustPile = [];
  G.block = 0; G.strength = 0; G.dex = 0; G.lantern = false;
  G.pWeak = 0; G.pVuln = 0; G.pPoison = 0;
  G.turn = 0; G.selected = -1; G.busy = false;
  G.screen = 'combat';
  banner(nodeType === 'boss' ? 'THE ADMIRAL OF THE DEEP' : nodeType === 'elite' ? 'ELITE BOARDING!' : 'ENEMY ON DECK!');
  say(`${G.enemies.map((e) => e.name).join(' + ')} board${G.enemies.length > 1 ? '' : 's'} your ship!`);
  startPlayerTurn();
}

export function startPlayerTurn() {
  G.turn++;
  G.stats.turns++;
  G.block = 0;
  G.maxEnergy = TUNING.energyPerTurn + (G.lantern ? 1 : 0);
  G.energy = G.maxEnergy;
  if (G.pPoison > 0) {
    hurtPlayer(G.pPoison, true);
    say(`Brine Rot eats at you for ${G.pPoison}.`);
    G.pPoison = Math.max(0, G.pPoison - 1);
    if (checkDeath()) return;
  }
  drawCards(TUNING.handSize);
  sfx.turn();
}

export function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!G.drawPile.length) {
      if (!G.discardPile.length) return;
      G.drawPile = G.rng.shuffle(G.discardPile);
      G.discardPile = [];
      say('Discard shuffled back into the deck.');
    }
    if (G.hand.length < 10) G.hand.push(G.drawPile.pop());
  }
}

const alive = () => G.enemies.filter((e) => e.hp > 0);
export const needsTarget = (card) => {
  const d = CARDS[card.id];
  return (d.dmg && !d.aoe && !d.randomHits) || d.vuln || d.weak || d.poison;
};

export function tryPlayCard(handIdx, targetIdx = null) {
  if (G.screen !== 'combat' || G.busy) return false;
  const card = G.hand[handIdx];
  if (!card) return false;
  const d = CARDS[card.id];
  if (d.cost > G.energy) { say(`Not enough Energy for ${d.name} (needs ${d.cost}).`); return false; }
  const foes = alive();
  if (needsTarget(card) && foes.length > 1 && targetIdx === null) {
    G.selected = handIdx;
    say(`Choose a target for ${cardName(card)} — click an enemy.`);
    return false;
  }
  const target = targetIdx !== null ? G.enemies[targetIdx] : foes[0];
  playCard(handIdx, target);
  return true;
}

export function playCard(handIdx, target) {
  const card = G.hand[handIdx];
  const d = CARDS[card.id];
  const up = card.up ? 3 : 0;
  G.energy -= d.cost;
  G.hand.splice(handIdx, 1);
  G.selected = -1;
  G.stats.cardsPlayed++;
  sfx.card();
  say(`You play ${cardName(card)}.`);

  if (d.dmg) {
    const hits = d.hits || 1;
    for (let h = 0; h < hits; h++) {
      const foes = alive();
      if (!foes.length) break;
      const victims = d.aoe ? foes : [d.randomHits ? G.rng.pick(foes) : (target && target.hp > 0 ? target : foes[0])];
      for (const v of victims) damageEnemy(v, d.dmg + up + G.strength);
    }
    if (d.cost >= 2 || d.dmg >= 13) sfx.cannon(); else sfx.hit();
  }
  const applyTo = (fn) => { if (target && target.hp > 0) fn(target); };
  if (d.vuln) applyTo((e) => { e.vuln += d.vuln; floaterAt(e, `VULN ${d.vuln}`, '#e8a13a'); });
  if (d.weak) applyTo((e) => { e.weak += d.weak; floaterAt(e, `WEAK ${d.weak}`, '#8fb3c7'); });
  if (d.poison) { applyTo((e) => { e.poison += d.poison; floaterAt(e, `ROT ${d.poison}`, '#5fbf77'); }); sfx.poison(); }
  if (d.vulnAll) for (const e of alive()) e.vuln += d.vulnAll;
  if (d.weakAll) for (const e of alive()) e.weak += d.weakAll;
  if (d.poisonAll) { for (const e of alive()) { e.poison += d.poisonAll; floaterAt(e, `ROT ${d.poisonAll}`, '#5fbf77'); } sfx.poison(); }
  if (d.block) { G.block += d.block + up + G.dex; floater(215, 330, `+${d.block + up + G.dex} BLOCK`, '#4fa3e3', 26); sfx.block(); }
  if (d.heal) { const healed = Math.min(G.maxHp - G.hp, d.heal + up); G.hp += healed; floater(215, 300, `+${healed} HP`, '#5fbf77', 28); sfx.heal(); }
  if (d.energy) { G.energy += d.energy; floater(120, 470, `+${d.energy} ENERGY`, '#f2c14e', 26); }
  if (d.strength) { G.strength += d.strength; floater(215, 300, `+${d.strength} STRENGTH`, '#e4572e', 26); sfx.power(); }
  if (d.dex) { G.dex += d.dex; floater(215, 300, `+${d.dex} DEXTERITY`, '#4fa3e3', 26); sfx.power(); }
  if (d.lantern) { G.lantern = true; floater(215, 300, 'STORM LANTERN LIT', '#f2c14e', 26); sfx.power(); }
  if (d.gold) { G.gold += d.gold; G.stats.goldEarned += d.gold; floater(215, 270, `+${d.gold} GOLD`, '#f2c14e', 24); sfx.coin(); }
  if (d.selfDmg) hurtPlayer(d.selfDmg, true);
  if (d.draw) drawCards(d.draw);

  if (d.exhaust || d.type === 'power') G.exhaustPile.push(card);
  else G.discardPile.push(card);

  if (checkDeath()) return;
  if (!alive().length) winCombat();
}

export function enemyPos(e) {
  const foes = G.enemies;
  const spread = foes.length === 1 ? [880] : foes.length === 2 ? [760, 1010] : [640, 850, 1055];
  return { x: spread[e.slot] || 880, y: e.boss ? 330 : 360 };
}
function floaterAt(e, text, color) { const p = enemyPos(e); floater(p.x, p.y - 130, text, color, 24); }

export function damageEnemy(e, raw) {
  let dmg = raw;
  if (G.pWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked;
  const dealt = dmg - blocked;
  e.hp -= dealt;
  e.flash = 0.25;
  G.stats.damageDealt += dealt;
  G.shake = Math.min(9, 3 + dealt * 0.25);
  const p = enemyPos(e);
  floater(p.x + (Math.random() * 40 - 20), p.y - 110, dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt > 0 ? '#ffd166' : '#8fb3c7', dealt >= 15 ? 42 : 32);
  burst(p.x, p.y - 40, dealt > 0 ? '#e4572e' : '#8fb3c7', dealt >= 15 ? 26 : 14);
  if (e.hp <= 0) { e.hp = 0; say(`${e.name} sinks beneath the waves!`); sfx.death(); burst(p.x, p.y - 40, '#bfe8dd', 34, 300); }
}

export function hurtPlayer(raw, ignoreBlock = false) {
  let dmg = raw;
  if (!ignoreBlock && G.pVuln > 0) dmg = Math.floor(dmg * 1.5);
  let dealt = dmg;
  if (!ignoreBlock) {
    const blocked = Math.min(G.block, dmg);
    G.block -= blocked;
    dealt = dmg - blocked;
  }
  G.hp -= dealt;
  if (dealt > 0) { floater(215, 320, `-${dealt} HP`, '#ff6b6b', 34); G.shake = Math.min(10, 4 + dealt * 0.3); sfx.hurt(); }
  else floater(215, 320, 'BLOCKED!', '#8fb3c7', 26);
  return dealt;
}

export function endTurn() {
  if (G.screen !== 'combat' || G.busy) return;
  G.busy = true;
  G.selected = -1;
  G.discardPile.push(...G.hand);
  G.hand = [];
  // Brine Rot ticks on enemies before they act.
  for (const e of alive()) {
    if (e.poison > 0) {
      e.hp -= e.poison;
      floaterAt(e, `ROT -${e.poison}`, '#5fbf77');
      e.poison = Math.max(0, e.poison - 1);
      if (e.hp <= 0) { e.hp = 0; say(`${e.name} rots away!`); sfx.death(); }
    }
  }
  if (!alive().length) { G.busy = false; winCombat(); return; }
  setTimeout(() => enemyPhase(), 420);
}

function enemyPhase() {
  for (const e of alive()) {
    e.block = 0;
    const m = e.intent;
    if (m.k === 'attack') {
      const hits = m.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = m.dmg + e.strength;
        if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
        hurtPlayer(dmg);
        if (checkDeath()) return;
      }
      say(`${e.name} attacks for ${m.dmg + e.strength}${hits > 1 ? ` ×${hits}` : ''}!`);
      sfx.hit();
    } else if (m.k === 'block') { e.block += m.amt; floaterAt(e, `+${m.amt} BLOCK`, '#4fa3e3'); sfx.block(); }
    else if (m.k === 'buff') { e.strength += m.str; floaterAt(e, `+${m.str} STR`, '#9b6dd6'); sfx.power(); }
    else if (m.k === 'poison') { G.pPoison += m.amt; floater(215, 300, `ROT ${m.amt}`, '#5fbf77', 26); sfx.poison(); }
    else if (m.k === 'debuff') {
      if (m.weak) G.pWeak += m.weak;
      if (m.vuln) G.pVuln += m.vuln;
      floater(215, 300, 'CURSED!', '#e8a13a', 28); sfx.poison();
    }
    // statuses decay, next intent is telegraphed
    e.vuln = Math.max(0, e.vuln - 1);
    e.weak = Math.max(0, e.weak - 1);
    e.moveIdx = (e.moveIdx + 1) % e.moves.length;
    e.intent = e.moves[e.moveIdx];
  }
  G.pWeak = Math.max(0, G.pWeak - 1);
  G.pVuln = Math.max(0, G.pVuln - 1);
  G.busy = false;
  if (G.screen === 'combat') { banner('YOUR TURN'); startPlayerTurn(); }
}

function checkDeath() {
  if (G.hp > 0) return false;
  G.hp = 0;
  G.screen = 'over';
  G.busy = false;
  sfx.lose();
  return true;
}

export function rollRewardCards(n, eliteBoost = false) {
  const picked = [];
  let guard = 0;
  while (picked.length < n && guard++ < 200) {
    const roll = G.rng.next();
    const rarity = roll < (eliteBoost ? 0.22 : 0.10) ? 'rare' : roll < 0.48 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !picked.includes(id));
    if (pool.length) picked.push(G.rng.pick(pool));
  }
  return picked.map((id) => makeCard(id));
}

function winCombat() {
  G.stats.battles++;
  if (G.nodeType === 'elite') G.stats.elites++;
  if (G.nodeType === 'boss') {
    G.screen = 'victory';
    sfx.win();
    return;
  }
  G.rewardGold = G.nodeType === 'elite' ? G.rng.int(45, 65) : G.rng.int(18, 32);
  G.gold += G.rewardGold;
  G.stats.goldEarned += G.rewardGold;
  G.rewardCards = rollRewardCards(3, G.nodeType === 'elite');
  G.screen = 'reward';
  sfx.win();
  say(`Victory! Plundered ${G.rewardGold} gold. Choose a card for your deck.`);
}

export function takeReward(card) {
  if (card) { G.deck.push(card); say(`${cardName(card)} joins your deck (${G.deck.length} cards).`); sfx.coin(); }
  G.screen = 'map';
}

export function openShop() {
  G.shopCards = rollRewardCards(3).map((card) => ({
    card, price: { common: 45, uncommon: 70, rare: 110 }[CARDS[card.id].rarity], sold: false,
  }));
  G.screen = 'shop';
  say('A drowned merchant grins. "Gold for power, Captain?"');
}

export const EVENTS = [
  { title: 'The Sunken Shrine', body: 'A shrine of barnacled gold glows beneath the hull.\nSomething down there is listening.',
    choices: [
      { label: 'Pray (−6 HP, gain a Rare card)', run() { hurtPlayer(6, true); const c = rollRewardCards(1, true)[0]; G.deck.push(c); return `The deep accepts. ${cardName(c)} is yours.`; } },
      { label: 'Take the offering (+55 gold)', run() { G.gold += 55; G.stats.goldEarned += 55; return 'Cold coins, warm pockets. +55 gold.'; } },
      { label: 'Sail on', run: () => 'Some doors stay shut. You sail on.' },
    ] },
  { title: 'A Message in a Bottle', body: 'The note reads: "The Admiral fears fire and rot.\nAlso, the third cove hides a surgeon."',
    choices: [
      { label: 'Follow the chart (heal 14 HP)', run() { const h = Math.min(G.maxHp - G.hp, 14); G.hp += h; return `The surgeon is real. Healed ${h} HP.`; } },
      { label: 'Sell the chart (+40 gold)', run() { G.gold += 40; G.stats.goldEarned += 40; return 'A fool and his gold. +40 gold.'; } },
    ] },
  { title: 'Ghost Dice', body: 'Two bone dice roll themselves across the deck.\nThey stop. They wait for your wager.',
    choices: [
      { label: 'Wager 30 gold (double or nothing)', run() { if (G.gold < 30) return 'You cannot cover the wager.'; G.gold -= 30; if (G.rng.chance(0.55)) { G.gold += 60; return 'Snake eyes for the dead! +60 gold.'; } return 'The dice laugh. −30 gold.'; } },
      { label: 'Kick them overboard', run: () => 'Splash. The crew approves.' },
    ] },
];

export function openEvent() {
  G.event = G.rng.pick(EVENTS);
  G.screen = 'event';
  say(G.event.title);
}

export function restHeal() {
  const h = Math.min(G.maxHp - G.hp, Math.round(G.maxHp * TUNING.restHealFrac));
  G.hp += h;
  sfx.heal();
  say(`You rest under the lanterns. Healed ${h} HP.`);
  G.screen = 'map';
}
export function restUpgrade(card) {
  card.up = true;
  sfx.power();
  say(`${cardName(card)} — sharpened by moonlight.`);
  G.screen = 'map';
}
