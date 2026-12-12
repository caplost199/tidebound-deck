// screens.js — title, the branching map, reward draft, rest, shop, events, endings.
import { G, newRun, say } from './state.js';
import { W, H, PAL, FONT, TUNING } from './config.js';
import { CARDS, cardName } from './cards.js';
import { NODE_INFO, reachableNodes } from './map.js';
import { enterNode, takeReward, restHeal, restUpgrade } from './combat.js';
import { rr, text, shadowText, button, pill } from './hud.js';
import { drawCard, drawCaptain, drawEnemy } from './render.js';
import { sfx } from './audio.js';

export function drawScreen(ctx) {
  switch (G.screen) {
    case 'title': return drawTitle(ctx);
    case 'map': return drawMap(ctx, true);
    case 'reward': return drawReward(ctx);
    case 'rest': return drawRest(ctx);
    case 'shop': return drawShop(ctx);
    case 'event': return drawEvent(ctx);
    case 'upgrade': return drawUpgrade(ctx);
    case 'over': return drawEnding(ctx, false);
    case 'victory': return drawEnding(ctx, true);
    default: return drawMap(ctx, true);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 18);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(13,42,60,0.96)');
  grad.addColorStop(1, 'rgba(7,26,40,0.96)');
  ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.5; ctx.strokeStyle = PAL.goldDark; ctx.stroke();
  ctx.restore();
}

function drawTitle(ctx) {
  drawCaptain(ctx, 300, 560);
  drawEnemy(ctx, { kind: 'admiral', scale: 1.55, flash: 0 }, 980, 560);
  shadowText(ctx, 'TIDEBOUND', W / 2, 128, '700 92px Georgia, serif', PAL.gold);
  shadowText(ctx, 'D E C K', W / 2, 204, '700 58px Georgia, serif', PAL.foam);
  text(ctx, 'A roguelike deckbuilder aboard a ghost ship', W / 2, 252, FONT.mid, PAL.parchment);
  panel(ctx, 390, 292, 500, 196);
  const lines = [
    '⚔  Fight boarding parties — read their INTENT,',
    '      then spend 3 Energy on cards from your hand.',
    '🗺  Chart a branching map: battles, elites, rests,',
    '      shops and mysteries. Every road ends at the',
    '      ADMIRAL OF THE DEEP.',
    '🃏  Draft 1 of 3 cards after every victory.',
    '      Build a deck that sinks the sea itself.',
  ];
  lines.forEach((l, i) => text(ctx, l, 424, 326 + i * 24, FONT.body, '#e8f2ee', 'left'));
  button(ctx, W / 2 - 170, 528, 340, 68, '⚓  START THE RUN', () => {
    sfx.power();
    newRun((Math.random() * 1e9) | 0);
  }, { font: '800 26px Georgia, serif', color: '#8a5a12' });
  text(ctx, 'Mouse + keyboard · 30 cards · synthesized sea-shanty audio · no two runs alike', W / 2, 640, FONT.small, PAL.dim);
}

const nodeXY = (node) => ({
  x: 440 + node.col * 200,
  y: node.type === 'boss' ? 182 : 652 - node.floor * 56,
});

export function drawMap(ctx, interactive) {
  shadowText(ctx, 'CHART YOUR COURSE', 640, 92, FONT.big, PAL.gold);
  text(ctx, G.floor < 0 ? 'Choose your first room — every road ends at the Admiral.' : 'Choose the next room. The tide only moves forward.', 640, 694, FONT.body, PAL.parchment);
  const reach = interactive ? reachableNodes(G) : [];
  const reachIds = new Set(reach.map((n) => n.id));
  // edges
  for (const node of [...G.map.floors.flat()]) {
    const a = nodeXY(node);
    for (const nextId of node.next) {
      const b = nodeXY(G.map.byId[nextId]);
      const onPath = G.visited.includes(node.id) && G.visited.includes(nextId);
      const open = reachIds.has(nextId) && (G.nodeId === node.id || G.nodeId === null);
      ctx.strokeStyle = onPath ? PAL.gold : open ? 'rgba(242,193,78,0.75)' : 'rgba(160,200,210,0.30)';
      ctx.lineWidth = onPath || open ? 4 : 2.5;
      ctx.setLineDash(onPath || open ? [] : [6, 7]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // nodes
  for (const node of [...G.map.floors.flat(), G.map.boss]) {
    const { x, y } = nodeXY(node);
    const info = NODE_INFO[node.type];
    const isReach = reachIds.has(node.id);
    const isVisited = G.visited.includes(node.id);
    const isCurrent = G.nodeId === node.id;
    const r = node.type === 'boss' ? 42 : 30;
    if (isReach) {
      const pulse = r + 9 + Math.sin(G.time * 4) * 3;
      ctx.beginPath(); ctx.arc(x, y, pulse, 0, Math.PI * 2);
      ctx.lineWidth = 3.5; ctx.strokeStyle = PAL.gold; ctx.stroke();
    }
    const grad = ctx.createRadialGradient(x - 8, y - 10, 4, x, y, r);
    grad.addColorStop(0, isVisited && !isCurrent ? '#33505e' : info.color);
    grad.addColorStop(1, '#0b2436');
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad; ctx.fill();
    ctx.lineWidth = isCurrent ? 4 : 2.5;
    ctx.strokeStyle = isCurrent ? '#ffffff' : isReach ? PAL.gold : 'rgba(255,255,255,0.5)';
    ctx.stroke();
    text(ctx, isVisited && !isCurrent ? '✓' : info.icon, x, y + 1, `700 ${node.type === 'boss' ? 34 : 25}px Georgia, serif`, '#ffffff');
    if (node.type === 'boss') shadowText(ctx, '♛ BOSS — ADMIRAL OF THE DEEP', x, y - 58, '800 19px "Segoe UI", sans-serif', '#ff8a8a');
    else if (isReach) pill(ctx, x + 74, y, info.label.toUpperCase(), PAL.gold, FONT.tiny);
    if (interactive && isReach) {
      G.buttons.push({ x: x - r - 6, y: y - r - 6, w: (r + 6) * 2, h: (r + 6) * 2, action: () => { sfx.click(); enterNode(node); } });
    }
  }
  drawDeckPanel(ctx);
  drawLegend(ctx);
}

function drawDeckPanel(ctx) {
  panel(ctx, 28, 120, 272, 520);
  text(ctx, `YOUR DECK · ${G.deck.length}`, 164, 152, FONT.mid, PAL.gold);
  const counts = {};
  for (const c of G.deck) counts[cardName(c)] = (counts[cardName(c)] || 0) + 1;
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  rows.slice(0, 16).forEach(([name, n], i) => {
    text(ctx, `${n}×`, 52, 190 + i * 27, FONT.body, PAL.gold, 'left');
    text(ctx, name, 92, 190 + i * 27, FONT.body, '#e8f2ee', 'left');
  });
  if (rows.length > 16) text(ctx, `…and ${rows.length - 16} more kinds`, 164, 190 + 16 * 27, FONT.small, PAL.dim);
  text(ctx, 'Synergy: Strength feeds', 164, 540, FONT.small, PAL.dim);
  text(ctx, 'multi-hit cards; Vulnerable', 164, 562, FONT.small, PAL.dim);
  text(ctx, 'makes Anchor Drop sink ships.', 164, 584, FONT.small, PAL.dim);
  text(ctx, `♥ ${G.hp}/${G.maxHp}   ◉ ${G.gold} gold`, 164, 618, FONT.body, PAL.parchment);
}

function drawLegend(ctx) {
  panel(ctx, 980, 120, 272, 392);
  text(ctx, 'THE CHART', 1116, 152, FONT.mid, PAL.gold);
  Object.values(NODE_INFO).forEach((info, i) => {
    const y = 196 + i * 42;
    ctx.beginPath(); ctx.arc(1024, y, 17, 0, Math.PI * 2);
    ctx.fillStyle = info.color; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke();
    text(ctx, info.icon, 1024, y + 1, '700 16px Georgia, serif', '#ffffff');
    text(ctx, info.label, 1056, y, FONT.body, '#e8f2ee', 'left');
  });
  text(ctx, 'Gold rings = rooms you', 1116, 462, FONT.small, PAL.dim);
  text(ctx, 'can sail to right now.', 1116, 484, FONT.small, PAL.dim);
}

function drawReward(ctx) {
  shadowText(ctx, 'VICTORY!', W / 2, 118, '700 64px Georgia, serif', PAL.gold);
  pill(ctx, W / 2, 172, `◉ Plundered ${G.rewardGold} gold — now draft 1 card for your deck`, PAL.gold, FONT.body);
  G.rewardCards.forEach((card, i) => {
    const cx = 340 + i * 300, cy = 420;
    const hover = G.mouse.x > cx - 105 && G.mouse.x < cx + 105 && G.mouse.y > cy - 150 && G.mouse.y < cy + 150;
    drawCard(ctx, card, cx, cy - (hover ? 14 : 0), 200, 276, 0, { selected: hover });
    G.buttons.push({ x: cx - 100, y: cy - 150, w: 200, h: 300, action: () => takeReward(card) });
  });
  button(ctx, W / 2 - 130, 612, 260, 52, 'Skip card ▸', () => takeReward(null));
  text(ctx, `Your deck grows: ${G.deck.length} cards → ${G.deck.length + 1}. Thin decks draw their best cards more often — skipping is a real choice.`, W / 2, 692, FONT.small, PAL.dim);
}

function drawRest(ctx) {
  shadowText(ctx, '⚓ A QUIET COVE', W / 2, 140, FONT.big, PAL.green);
  text(ctx, 'Lanterns low, sea calm. The crew waits for your order, Captain.', W / 2, 186, FONT.body, PAL.parchment);
  drawCaptain(ctx, 340, 540);
  const healAmt = Math.min(G.maxHp - G.hp, Math.round(G.maxHp * TUNING.restHealFrac));
  panel(ctx, 520, 250, 560, 300);
  text(ctx, `♥ ${G.hp} / ${G.maxHp} HP`, 800, 296, FONT.mid, '#ff9d9d');
  button(ctx, 580, 340, 440, 64, `REST — heal ${healAmt} HP`, () => restHeal(), { font: '800 22px "Segoe UI", sans-serif' });
  const upgradable = G.deck.some((c) => !c.up);
  button(ctx, 580, 428, 440, 64, 'SHARPEN — upgrade a card (+)', () => { G.screen = 'upgrade'; },
    { font: '800 22px "Segoe UI", sans-serif', disabled: !upgradable, color: '#5b4390' });
  text(ctx, 'Healing keeps you alive. Upgrading wins the boss fight. Choose.', 800, 584, FONT.small, PAL.dim);
}

function drawUpgrade(ctx) {
  shadowText(ctx, 'CHOOSE A CARD TO UPGRADE', W / 2, 104, FONT.big, PAL.violet);
  text(ctx, 'Upgraded cards deal +3 damage / gain +3 Block / heal +3.', W / 2, 140, FONT.body, PAL.parchment);
  const list = G.deck.filter((c) => !c.up).slice(0, 12);
  list.forEach((card, i) => {
    const cx = 190 + (i % 6) * 180, cy = 300 + Math.floor(i / 6) * 250;
    drawCard(ctx, card, cx, cy, 150, 206, 0, {});
    G.buttons.push({ x: cx - 75, y: cy - 103, w: 150, h: 206, action: () => restUpgrade(card) });
  });
  button(ctx, W / 2 - 110, 640, 220, 48, '← Back', () => { G.screen = 'rest'; });
}

function drawShop(ctx) {
  shadowText(ctx, '◉ THE DROWNED MERCHANT', W / 2, 104, FONT.big, PAL.gold);
  text(ctx, `"Gold for power, Captain?"   You carry ◉ ${G.gold} gold.`, W / 2, 142, FONT.body, PAL.parchment);
  G.shopCards.forEach((item, i) => {
    const cx = 300 + i * 260, cy = 370;
    drawCard(ctx, item.card, cx, cy, 180, 248, 0, { affordable: !item.sold && G.gold >= item.price });
    if (item.sold) shadowText(ctx, 'SOLD', cx, cy, '700 40px Georgia, serif', PAL.red);
    button(ctx, cx - 90, cy + 142, 180, 48, item.sold ? '— sold —' : `Buy · ◉ ${item.price}`, () => {
      if (G.gold < item.price) { say('Not enough gold.'); return; }
      G.gold -= item.price; item.sold = true;
      G.deck.push(item.card);
      sfx.coin();
      say(`${cardName(item.card)} joins your deck.`);
    }, { disabled: item.sold || G.gold < item.price, font: '800 19px "Segoe UI", sans-serif' });
  });
  const healAmt = Math.min(G.maxHp - G.hp, 20);
  button(ctx, 980, 262, 250, 56, `Surgeon: heal ${healAmt} · ◉ ${TUNING.shopHealCost}`, () => {
    if (G.gold < TUNING.shopHealCost || healAmt <= 0) return;
    G.gold -= TUNING.shopHealCost; G.hp += healAmt; sfx.heal();
    say(`Patched up. Healed ${healAmt} HP.`);
  }, { disabled: G.gold < TUNING.shopHealCost || healAmt <= 0, font: FONT.body });
  button(ctx, 980, 336, 250, 56, `Burn a weak card · ◉ ${TUNING.shopRemoveCost}`, () => {
    if (G.gold < TUNING.shopRemoveCost || G.deck.length <= 5) return;
    const idx = G.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
    const [removed] = G.deck.splice(idx >= 0 ? idx : 0, 1);
    G.gold -= TUNING.shopRemoveCost; sfx.power();
    say(`${cardName(removed)} burns. Your deck is leaner (${G.deck.length}).`);
  }, { disabled: G.gold < TUNING.shopRemoveCost, font: FONT.body, color: '#5b4390' });
  button(ctx, 980, 410, 250, 56, 'Leave shop ▸', () => { G.screen = 'map'; }, { font: FONT.body });
  if (G.message) text(ctx, G.message, W / 2, 668, FONT.body, PAL.parchment);
}

function drawEvent(ctx) {
  const ev = G.event;
  panel(ctx, 290, 150, 700, 430);
  shadowText(ctx, `?  ${ev.title}`, W / 2, 214, FONT.big, PAL.violet);
  ev.body.split('\n').forEach((l, i) => text(ctx, l, W / 2, 272 + i * 28, FONT.body, '#e8f2ee'));
  if (G.eventResult) {
    text(ctx, G.eventResult, W / 2, 392, FONT.mid, PAL.gold);
    button(ctx, W / 2 - 150, 460, 300, 58, 'Sail on ▸', () => { G.eventResult = null; G.screen = 'map'; });
  } else {
    ev.choices.forEach((choice, i) => {
      button(ctx, 390, 356 + i * 72, 500, 58, choice.label, () => {
        G.eventResult = choice.run();
        if (G.hp <= 0) { G.hp = 0; G.screen = 'over'; sfx.lose(); }
        else sfx.coin();
      }, { font: '700 19px "Segoe UI", sans-serif', color: '#5b4390' });
    });
  }
}

function drawEnding(ctx, won) {
  if (won) {
    drawCaptain(ctx, 340, 560);
    shadowText(ctx, 'THE SEA IS YOURS!', W / 2, 150, '700 68px Georgia, serif', PAL.gold);
    text(ctx, 'The Admiral of the Deep sinks, and the tide finally lets go of your ship.', W / 2, 208, FONT.body, PAL.parchment);
  } else {
    drawEnemy(ctx, { kind: 'admiral', scale: 1.4, flash: 0 }, 940, 560);
    shadowText(ctx, 'CLAIMED BY THE DEEP', W / 2, 150, '700 62px Georgia, serif', '#ff8a8a');
    text(ctx, 'Your ship joins the fleet of the drowned. The deck, though, remembers.', W / 2, 208, FONT.body, PAL.parchment);
  }
  panel(ctx, 440, 258, 400, 252);
  text(ctx, 'RUN RECORD', W / 2, 296, FONT.mid, PAL.gold);
  const s = G.stats;
  const rows = [
    ['Rooms charted', `${G.visited.length} / 9`],
    ['Battles won', s.battles],
    ['Elites sunk', s.elites],
    ['Cards played', s.cardsPlayed],
    ['Damage dealt', s.damageDealt],
    ['Gold plundered', s.goldEarned],
    ['Final deck', `${G.deck.length} cards`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 486, 336 + i * 25, FONT.body, PAL.dim, 'left');
    text(ctx, String(v), 794, 336 + i * 25, FONT.body, '#ffffff', 'right');
  });
  button(ctx, W / 2 - 170, 548, 340, 64, '⚓  NEW RUN', () => { sfx.power(); newRun((Math.random() * 1e9) | 0); },
    { font: '800 24px Georgia, serif', color: '#8a5a12' });
}

export function drawMapOverlay(ctx) {
  ctx.fillStyle = 'rgba(4,14,22,0.88)';
  ctx.fillRect(0, 0, W, H);
  drawMap(ctx, false);
  button(ctx, W / 2 - 110, 656, 220, 48, 'Close map (M)', () => { G.showMap = false; });
}
