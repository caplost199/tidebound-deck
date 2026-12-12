// render.js — draws the ghost ship, the captain, the boarding party and the hand.
import { G } from './state.js';
import { W, H, PAL, FONT } from './config.js';
import { CARDS, RARITY, TYPE_COLOR, cardName, upgradedText } from './cards.js';
import { intentLabel, INTENT_COLOR } from './enemies.js';
import { enemyPos } from './combat.js';
import { rr, text, shadowText, button, pill, hpBar, drawTopBar, drawEnergyOrb, drawPile } from './hud.js';
import { drawScreen } from './screens.js';

export function draw(ctx) {
  ctx.save();
  if (G.shake > 0) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake * 0.6);
  G.buttons = [];
  G.cardRects = [];
  G.enemyRects = [];
  drawBackground(ctx);
  if (G.screen === 'combat') drawCombat(ctx);
  else drawScreen(ctx);
  drawFx(ctx);
  ctx.restore();
  if (G.screen !== 'title') drawTopBar(ctx);
  if (G.bannerT > 0 && G.screen === 'combat') {
    const a = Math.min(1, G.bannerT / 0.5, (1.6 - G.bannerT) / 0.25 + 0.2);
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a));
    shadowText(ctx, G.banner, W / 2, 150, '700 52px Georgia, serif', PAL.gold);
    ctx.restore();
  }
}

export function drawBackground(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#071826'); sky.addColorStop(0.45, '#0d3049');
  sky.addColorStop(0.72, '#12506b'); sky.addColorStop(1, '#0a2436');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // stars
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W, y = (i * 97) % 300;
    ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 14;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon + halo
  const halo = ctx.createRadialGradient(1120, 105, 10, 1120, 105, 150);
  halo.addColorStop(0, 'rgba(220,240,230,0.5)'); halo.addColorStop(1, 'rgba(220,240,230,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(1120, 105, 150, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9f2e4'; ctx.beginPath(); ctx.arc(1120, 105, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,180,170,0.5)';
  ctx.beginPath(); ctx.arc(1104, 92, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1136, 122, 7, 0, Math.PI * 2); ctx.fill();
  // distant waves
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    const baseY = 430 + layer * 26;
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= W; x += 32) {
      ctx.lineTo(x, baseY + Math.sin(x * 0.012 + G.time * (0.7 + layer * 0.3) + layer * 2) * (7 + layer * 3));
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fillStyle = ['rgba(18,80,107,0.55)', 'rgba(14,64,88,0.7)', 'rgba(10,48,70,0.9)'][layer];
    ctx.fill();
  }
  // mast + tattered sail + rigging
  ctx.strokeStyle = '#2c1d12'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(640, 480); ctx.lineTo(640, 70); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(470, 120); ctx.lineTo(810, 120); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(486, 128); ctx.quadraticCurveTo(640, 210 + Math.sin(G.time * 1.3) * 6, 794, 128);
  ctx.quadraticCurveTo(700, 300, 640, 318); ctx.quadraticCurveTo(560, 300, 486, 128);
  ctx.closePath();
  ctx.fillStyle = 'rgba(232,227,211,0.16)'; ctx.fill();
  ctx.strokeStyle = 'rgba(232,227,211,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(200,220,220,0.28)'; ctx.lineWidth = 2;
  for (const [x2, y2] of [[60, 470], [1220, 470], [200, 470], [1080, 470]]) {
    ctx.beginPath(); ctx.moveTo(640, 84); ctx.lineTo(x2, y2); ctx.stroke();
  }
  // deck planks
  const deck = ctx.createLinearGradient(0, 468, 0, H);
  deck.addColorStop(0, '#4a3421'); deck.addColorStop(1, '#241708');
  ctx.fillStyle = deck; ctx.fillRect(0, 468, W, H - 468);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = 486 + i * i * 3.4;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,220,160,0.10)'; ctx.lineWidth = 2;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(640 + i * 70, 468); ctx.lineTo(640 + i * 190, H); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(242,193,78,0.5)'; ctx.fillRect(0, 466, W, 3);
  // hanging lanterns
  for (const lx of [150, 1130]) {
    const sway = Math.sin(G.time * 1.6 + lx) * 6;
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 56); ctx.lineTo(lx + sway, 128); ctx.stroke();
    const g = ctx.createRadialGradient(lx + sway, 150, 4, lx + sway, 150, 90);
    g.addColorStop(0, 'rgba(255,190,80,0.65)'); g.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx + sway, 150, 90, 0, Math.PI * 2); ctx.fill();
    rr(ctx, lx + sway - 15, 128, 30, 44, 7);
    ctx.fillStyle = '#2c1d12'; ctx.fill();
    rr(ctx, lx + sway - 10, 134, 20, 32, 5);
    ctx.fillStyle = '#ffcf7a'; ctx.fill();
  }
  // fog banks
  ctx.fillStyle = 'rgba(190,225,220,0.07)';
  for (let i = 0; i < 5; i++) {
    const fx = ((i * 330 + G.time * 14) % (W + 420)) - 210;
    ctx.beginPath(); ctx.ellipse(fx, 452 + (i % 3) * 14, 190, 26, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCombat(ctx) {
  // message line
  if (G.message) {
    ctx.font = FONT.body;
    const w = Math.min(900, ctx.measureText(G.message).width + 44);
    rr(ctx, W / 2 - w / 2, 64, w, 36, 18);
    ctx.fillStyle = 'rgba(5,20,30,0.82)'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(242,193,78,0.6)'; ctx.stroke();
    text(ctx, G.message, W / 2, 83, FONT.body, PAL.parchment);
  }
  drawCaptain(ctx, 215, 468);
  hpBar(ctx, 215, 478, 200, G.hp, G.maxHp, G.block);
  const pStatus = [];
  if (G.strength) pStatus.push(`STR +${G.strength}`);
  if (G.dex) pStatus.push(`DEX +${G.dex}`);
  if (G.pWeak) pStatus.push(`WEAK ${G.pWeak}`);
  if (G.pVuln) pStatus.push(`VULN ${G.pVuln}`);
  if (G.pPoison) pStatus.push(`ROT ${G.pPoison}`);
  if (G.lantern) pStatus.push('LANTERN +1⚡');
  if (pStatus.length) pill(ctx, 215, 168, pStatus.join(' · '), PAL.violet, FONT.tiny);

  for (const e of G.enemies) {
    if (e.hp <= 0) continue;
    const p = enemyPos(e);
    const bob = Math.sin(G.time * 2 + e.slot * 1.7) * 4;
    drawEnemy(ctx, e, p.x, 468 + bob);
    // intent — the most important read on screen, so it is BIG
    const label = intentLabel(e.intent, e.strength);
    const color = INTENT_COLOR[e.intent.k];
    const iy = Math.max(118, 468 - 238 * e.scale - 14);
    ctx.save();
    ctx.shadowColor = color; ctx.shadowBlur = 14;
    pill(ctx, p.x, iy, `${intentIcon(e.intent.k)} ${label}`, color, '800 21px "Segoe UI", sans-serif');
    ctx.restore();
    text(ctx, 'INTENT', p.x, iy - 30, '800 11px "Segoe UI", sans-serif', 'rgba(255,255,255,0.75)');
    shadowText(ctx, e.name, p.x, 452, e.boss ? '700 24px Georgia, serif' : FONT.body, e.elite || e.boss ? PAL.gold : '#ffffff');
    hpBar(ctx, p.x, 478, e.boss ? 280 : 190, e.hp, e.maxHp, e.block);
    const st = [];
    if (e.strength) st.push(`STR +${e.strength}`);
    if (e.vuln) st.push(`VULN ${e.vuln}`);
    if (e.weak) st.push(`WEAK ${e.weak}`);
    if (e.poison) st.push(`ROT ${e.poison}`);
    if (st.length) pill(ctx, p.x, iy + 34, st.join(' · '), PAL.green, FONT.tiny);
    const hw = 90 * e.scale, hh = 210 * e.scale;
    G.enemyRects.push({ x: p.x - hw, y: 468 - hh, w: hw * 2, h: hh, enemy: e });
    if (G.selected >= 0) {
      ctx.save();
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]); ctx.lineDashOffset = -G.time * 30;
      rr(ctx, p.x - hw - 6, 468 - hh - 6, hw * 2 + 12, hh + 12, 16); ctx.stroke();
      ctx.restore();
    }
  }

  drawEnergyOrb(ctx, 92, 612);
  drawPile(ctx, 212, 606, G.drawPile.length, 'DECK');
  drawPile(ctx, 1146, 606, G.discardPile.length, 'DISCARD', true);
  if (G.exhaustPile.length) text(ctx, `Exhausted: ${G.exhaustPile.length}`, 1146, 700, FONT.tiny, PAL.dim);

  drawHand(ctx);
  button(ctx, 1086, 384, 176, 58, G.busy ? 'ENEMY TURN…' : 'END TURN ▸', () => {}, { disabled: G.busy, color: '#8a5a12', font: '800 20px "Segoe UI", sans-serif' });
  // the real action is wired in input via this marker button
  const btn = G.buttons[G.buttons.length - 1];
  if (btn) btn.action = 'endTurn';
  text(ctx, 'Click a card (or keys 1–5) · E = end turn', 640, 712, FONT.tiny, 'rgba(255,255,255,0.55)');
}

function intentIcon(k) {
  return { attack: '⚔', block: '⛨', buff: '▲', debuff: '✦', poison: '☣' }[k] || '!';
}

export function drawHand(ctx) {
  const n = G.hand.length;
  if (!n) return;
  const cw = 148, ch = 204, gap = Math.min(158, 800 / n);
  const totalW = gap * (n - 1) + cw;
  const startX = W / 2 - totalW / 2 + 26;
  G.hand.forEach((card, i) => {
    const d = CARDS[card.id];
    const affordable = d.cost <= G.energy;
    const x = startX + i * gap;
    const hover = G.mouse.x >= x && G.mouse.x <= x + cw && G.mouse.y >= 470;
    const lift = G.selected === i ? 44 : hover ? 26 : 0;
    const y = 502 - lift + Math.abs(i - (n - 1) / 2) * 5;
    const rot = (i - (n - 1) / 2) * 0.035;
    drawCard(ctx, card, x + cw / 2, y + ch / 2, cw, ch, rot, { affordable, selected: G.selected === i });
    text(ctx, String(i + 1), x + cw / 2, y + ch + 2, '800 13px "Segoe UI", sans-serif', 'rgba(255,255,255,0.6)');
    G.cardRects.push({ x, y: y - 10, w: cw, h: ch + 16, index: i });
  });
}

export function drawCard(ctx, card, cx, cy, w, h, rot = 0, opts = {}) {
  const d = CARDS[card.id];
  const rarity = RARITY[d.rarity];
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(rot);
  if (opts.affordable === false) ctx.globalAlpha = 0.55;
  ctx.shadowColor = opts.selected ? PAL.gold : 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = opts.selected ? 26 : 12; ctx.shadowOffsetY = 5;
  rr(ctx, -w / 2, -h / 2, w, h, 13);
  const body = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  body.addColorStop(0, '#f7ecd2'); body.addColorStop(1, '#e3d0a4');
  ctx.fillStyle = body; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'transparent';
  ctx.lineWidth = opts.selected ? 4 : 3;
  ctx.strokeStyle = opts.selected ? PAL.gold : PAL.cardEdge; ctx.stroke();
  // header band in type colour
  ctx.save();
  rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, 46, 10); ctx.clip();
  ctx.fillStyle = TYPE_COLOR[d.type]; ctx.fillRect(-w / 2, -h / 2, w, 52);
  ctx.restore();
  // name (up to two lines)
  const name = cardName(card);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const words = name.split(' ');
  const lines = [];
  let line = '';
  const fs = Math.min(1.35, w / 148);
  ctx.font = `700 ${Math.round(17 * fs)}px Georgia, serif`;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > w - 44 && line) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  lines.push(line);
  lines.slice(0, 2).forEach((l, i) => {
    ctx.fillText(l, 8, -h / 2 + (lines.length > 1 ? 16 + i * 19 : 26));
  });
  // cost orb
  const costGrad = ctx.createRadialGradient(-w / 2 + 8, -h / 2 + 8, 2, -w / 2 + 17, -h / 2 + 17, 20);
  costGrad.addColorStop(0, '#ffe9a8'); costGrad.addColorStop(1, '#b8862b');
  ctx.beginPath(); ctx.arc(-w / 2 + 17, -h / 2 + 17, 17, 0, Math.PI * 2);
  ctx.fillStyle = costGrad; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#6e4c0d'; ctx.stroke();
  text(ctx, String(d.cost), -w / 2 + 17, -h / 2 + 18, '800 21px Georgia, serif', '#4a3205');
  // art window
  const artY = -h / 2 + 54, artH = h * 0.38;
  rr(ctx, -w / 2 + 9, artY, w - 18, artH, 8);
  const art = ctx.createLinearGradient(0, artY, 0, artY + artH);
  art.addColorStop(0, '#17536e'); art.addColorStop(1, '#0b2c40');
  ctx.fillStyle = art; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = rarity.color; ctx.stroke();
  drawCardArt(ctx, d, 0, artY + artH / 2, Math.min(w, h) * 0.30);
  // type + rarity
  text(ctx, `${d.type.toUpperCase()} · ${rarity.label}`, 0, artY + artH + 14, '800 11px "Segoe UI", sans-serif', TYPE_COLOR[d.type]);
  // rules text
  ctx.fillStyle = '#2a1c10'; ctx.font = `600 ${Math.round(15 * fs)}px "Segoe UI", sans-serif`;
  upgradedText(card).split('\n').forEach((l, i) => {
    ctx.fillText(l, 0, artY + artH + 38 + i * Math.round(19 * fs));
  });
  ctx.restore();
}

function drawCardArt(ctx, d, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#ffe9a8'; ctx.fillStyle = '#ffe9a8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const icon = d.icon;
  if (icon === 'sword' || icon === 'harpoon' || icon === 'splinter' || icon === 'shot') {
    ctx.beginPath(); ctx.moveTo(-s * 0.6, s * 0.6); ctx.lineTo(s * 0.55, -s * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.55, -s * 0.55); ctx.lineTo(s * 0.3, -s * 0.6); ctx.lineTo(s * 0.6, -s * 0.3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.35, s * 0.15); ctx.lineTo(-s * 0.15, s * 0.35); ctx.stroke();
  } else if (icon === 'shield' || icon === 'hull' || icon === 'shell') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.7); ctx.lineTo(s * 0.55, -s * 0.45); ctx.lineTo(s * 0.55, s * 0.1);
    ctx.quadraticCurveTo(s * 0.55, s * 0.55, 0, s * 0.75);
    ctx.quadraticCurveTo(-s * 0.55, s * 0.55, -s * 0.55, s * 0.1);
    ctx.lineTo(-s * 0.55, -s * 0.45); ctx.closePath();
    ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
  } else if (icon === 'cannon' || icon === 'keg') {
    ctx.fillRect(-s * 0.7, -s * 0.28, s * 1.15, s * 0.5);
    ctx.beginPath(); ctx.arc(-s * 0.35, s * 0.45, s * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.62, -s * 0.45, s * 0.24, 0, Math.PI * 2); ctx.fillStyle = '#e4572e'; ctx.fill();
  } else if (icon === 'wave' || icon === 'wind' || icon === 'fog') {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const yy = -s * 0.4 + i * s * 0.4;
      ctx.moveTo(-s * 0.75, yy);
      ctx.quadraticCurveTo(-s * 0.35, yy - s * 0.35, 0, yy);
      ctx.quadraticCurveTo(s * 0.35, yy + s * 0.35, s * 0.75, yy);
      ctx.stroke();
    }
  } else if (icon === 'anchor') {
    ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.35); ctx.lineTo(0, s * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.1); ctx.lineTo(s * 0.4, -s * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.62, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else if (icon === 'tentacle') {
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.75);
    ctx.quadraticCurveTo(-s * 0.7, -s * 0.2, 0, -s * 0.35);
    ctx.quadraticCurveTo(s * 0.65, -s * 0.5, s * 0.45, s * 0.15); ctx.stroke();
    ctx.fillStyle = '#bfe8dd';
    for (const [cx2, cy2] of [[-s * 0.45, s * 0.2], [-s * 0.2, -s * 0.25], [s * 0.3, -s * 0.3]]) {
      ctx.beginPath(); ctx.arc(cx2, cy2, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (icon === 'coin') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.62, 0, Math.PI * 2); ctx.fillStyle = PAL.gold; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#8a5a12'; ctx.stroke();
    text(ctx, '◉', 0, 2, `700 ${Math.round(s)}px Georgia, serif`, '#8a5a12');
  } else if (icon === 'lantern' || icon === 'bell') {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 1.1);
    g.addColorStop(0, 'rgba(255,210,110,0.9)'); g.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 1.1, 0, Math.PI * 2); ctx.fill();
    rr(ctx, -s * 0.35, -s * 0.6, s * 0.7, s * 1.2, 8);
    ctx.fillStyle = '#ffcf7a'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#6e4c0d'; ctx.stroke();
  } else if (icon === 'flag') {
    ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.75); ctx.lineTo(-s * 0.4, -s * 0.75); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.75); ctx.lineTo(s * 0.7, -s * 0.45); ctx.lineTo(-s * 0.4, -s * 0.1); ctx.closePath();
    ctx.fillStyle = '#d64545'; ctx.fill();
  } else if (icon === 'note') {
    text(ctx, '♪', 0, 4, `700 ${Math.round(s * 1.7)}px Georgia, serif`, '#cdb4f0');
  } else if (icon === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.75);
    ctx.quadraticCurveTo(s * 0.6, s * 0.1, s * 0.45, s * 0.45);
    ctx.quadraticCurveTo(s * 0.25, s * 0.8, 0, s * 0.8);
    ctx.quadraticCurveTo(-s * 0.25, s * 0.8, -s * 0.45, s * 0.45);
    ctx.quadraticCurveTo(-s * 0.6, s * 0.1, 0, -s * 0.75);
    ctx.fillStyle = '#e4572e'; ctx.fill();
  } else { // rope, map, pump, salt — a coiled rope / compass rose
    for (let r = s * 0.65; r > s * 0.15; r -= s * 0.17) {
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, -s * 0.8); ctx.lineTo(0, s * 0.8);
    ctx.moveTo(-s * 0.8, 0); ctx.lineTo(s * 0.8, 0); ctx.stroke();
  }
  ctx.restore();
}

export function drawCaptain(ctx, x, feetY) {
  const bob = Math.sin(G.time * 2.2) * 3;
  ctx.save(); ctx.translate(x, feetY + bob);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 4 - bob, 62, 13, 0, 0, Math.PI * 2); ctx.fill();
  // coat
  const coat = ctx.createLinearGradient(0, -190, 0, 0);
  coat.addColorStop(0, '#17616e'); coat.addColorStop(1, '#0b3542');
  ctx.beginPath();
  ctx.moveTo(-34, -168); ctx.quadraticCurveTo(-58, -70, -48, -4);
  ctx.lineTo(52, -4); ctx.quadraticCurveTo(46, -80, 32, -168);
  ctx.quadraticCurveTo(0, -182, -34, -168); ctx.closePath();
  ctx.fillStyle = coat; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#06222c'; ctx.stroke();
  // gold trim + belt
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -168); ctx.lineTo(0, -30); ctx.stroke();
  ctx.fillStyle = '#3a2410'; ctx.fillRect(-40, -84, 84, 16);
  ctx.fillStyle = PAL.gold; ctx.fillRect(-10, -82, 22, 12);
  // boots
  ctx.fillStyle = '#1c1108';
  ctx.fillRect(-38, -16, 26, 16); ctx.fillRect(14, -16, 26, 16);
  // sword arm (right, raised)
  ctx.strokeStyle = '#0e4754'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, -150); ctx.lineTo(74, -118); ctx.stroke();
  ctx.strokeStyle = '#dfe9ec'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(74, -118); ctx.lineTo(128, -178); ctx.stroke();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(62, -104); ctx.lineTo(86, -132); ctx.stroke();
  // lantern arm (left)
  ctx.strokeStyle = '#0e4754'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(-32, -148); ctx.lineTo(-72, -104); ctx.stroke();
  const lg = ctx.createRadialGradient(-78, -78, 3, -78, -78, 62);
  lg.addColorStop(0, 'rgba(255,205,100,0.8)'); lg.addColorStop(1, 'rgba(255,205,100,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(-78, -78, 62, 0, Math.PI * 2); ctx.fill();
  rr(ctx, -92, -100, 28, 42, 6); ctx.fillStyle = '#2c1d12'; ctx.fill();
  rr(ctx, -87, -94, 18, 30, 4); ctx.fillStyle = '#ffd98a'; ctx.fill();
  // head + beard + tricorn
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(0, -196, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3421';
  ctx.beginPath(); ctx.arc(0, -182, 22, 0.1 * Math.PI, 0.9 * Math.PI); ctx.fill();
  ctx.fillStyle = '#14202b';
  ctx.beginPath(); ctx.ellipse(0, -216, 52, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-34, -216); ctx.quadraticCurveTo(0, -258, 34, -216); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -216, 52, 13, 0, 0, Math.PI); ctx.stroke();
  text(ctx, '☠', 0, -232, '700 20px Georgia, serif', PAL.bone);
  ctx.fillStyle = '#14202b';
  ctx.beginPath(); ctx.arc(-9, -198, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, -198, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  shadowText(ctx, 'YOU · The Captain', x, feetY - 268 + bob, FONT.body, PAL.foam);
}

export function drawEnemy(ctx, e, x, feetY) {
  const s = e.scale;
  ctx.save(); ctx.translate(x, feetY); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath(); ctx.ellipse(0, 4, 58, 12, 0, 0, Math.PI * 2); ctx.fill();
  const flash = e.flash > 0;
  const body = (color) => (flash ? '#ffffff' : color);
  ctx.lineCap = 'round';
  if (e.kind === 'crab') {
    ctx.strokeStyle = body('#8a3b2a'); ctx.lineWidth = 9;
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(side * 34, -46 + i * 8);
      ctx.quadraticCurveTo(side * 78, -58 + i * 16, side * 86, -6 + i * 4); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, -66, 62, 44, 0, 0, Math.PI * 2);
    ctx.fillStyle = body('#b5502f'); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#5e2415'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -82, 44, 26, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = body('#cf6a3e'); ctx.fill();
    for (const side of [-1, 1]) { // claws
      ctx.beginPath(); ctx.arc(side * 74, -96, 24, 0, Math.PI * 2);
      ctx.fillStyle = body('#cf6a3e'); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(side * 74, -96); ctx.lineTo(side * 96, -118); ctx.lineTo(side * 88, -84); ctx.closePath();
      ctx.fillStyle = body('#e8e3d3'); ctx.fill();
    }
    ctx.strokeStyle = '#5e2415'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-14, -104); ctx.lineTo(-18, -132); ctx.moveTo(14, -104); ctx.lineTo(18, -132); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-18, -136, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(18, -136, 7, 0, Math.PI * 2); ctx.fill();
  } else if (e.kind === 'wraith') {
    const grad = ctx.createLinearGradient(0, -210, 0, 0);
    grad.addColorStop(0, body('rgba(140,200,215,0.95)')); grad.addColorStop(1, 'rgba(70,130,160,0.25)');
    ctx.beginPath();
    ctx.moveTo(0, -212);
    ctx.quadraticCurveTo(46, -196, 42, -110);
    ctx.quadraticCurveTo(52, -40, 34, -2);
    ctx.lineTo(16, -26); ctx.lineTo(0, -4); ctx.lineTo(-16, -26); ctx.lineTo(-34, -2);
    ctx.quadraticCurveTo(-52, -50, -42, -112);
    ctx.quadraticCurveTo(-46, -196, 0, -212); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    ctx.fillStyle = '#0a2436';
    ctx.beginPath(); ctx.ellipse(0, -178, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#aef3ff';
    ctx.beginPath(); ctx.arc(-9, -182, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -182, 4.5, 0, Math.PI * 2); ctx.fill();
    const lg = ctx.createRadialGradient(58, -96, 3, 58, -96, 54);
    lg.addColorStop(0, 'rgba(140,240,255,0.85)'); lg.addColorStop(1, 'rgba(140,240,255,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(58, -96, 54, 0, Math.PI * 2); ctx.fill();
    rr(ctx, 46, -118, 24, 38, 6); ctx.fillStyle = '#12303e'; ctx.fill();
    rr(ctx, 51, -112, 14, 26, 4); ctx.fillStyle = '#aef3ff'; ctx.fill();
  } else if (e.kind === 'siren') {
    ctx.beginPath(); // gown of sea-foam
    ctx.moveTo(-20, -150); ctx.quadraticCurveTo(-56, -60, -48, -2);
    ctx.lineTo(48, -2); ctx.quadraticCurveTo(56, -60, 20, -150);
    ctx.quadraticCurveTo(0, -162, -20, -150); ctx.closePath();
    ctx.fillStyle = body('#2e7d8c'); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#123c46'; ctx.stroke();
    ctx.fillStyle = body('#cfe8e2');
    ctx.beginPath(); ctx.arc(0, -178, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body('#173f4d'); // hair
    ctx.beginPath(); ctx.arc(0, -190, 27, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-29, -192, 12, 78); ctx.fillRect(17, -192, 12, 78);
    ctx.fillStyle = '#0a2436';
    ctx.beginPath(); ctx.arc(-8, -180, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -180, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = body('#cfe8e2'); ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(-18, -140); ctx.quadraticCurveTo(-62, -116, -70, -78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -140); ctx.quadraticCurveTo(62, -116, 70, -78); ctx.stroke();
    text(ctx, '♪', 62, -150 + Math.sin(G.time * 3) * 5, '700 30px Georgia, serif', '#cdb4f0');
  } else if (e.kind === 'monkey') {
    ctx.strokeStyle = body('#6b4a2f'); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(24, -40); ctx.quadraticCurveTo(78, -30, 70, -96); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -66, 36, 46, 0, 0, Math.PI * 2);
    ctx.fillStyle = body('#7d5836'); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -56, 22, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = body('#c8a87e'); ctx.fill();
    ctx.fillStyle = body('#c8a87e');
    ctx.beginPath(); ctx.arc(0, -132, 27, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-28, -136, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(28, -136, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14202b';
    ctx.beginPath(); ctx.arc(-9, -136, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -136, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -120, 13, 8, 0, 0, Math.PI * 2); ctx.fillStyle = body('#a37f56'); ctx.fill();
    // powder keg held high
    rr(ctx, -66, -168, 42, 52, 8); ctx.fillStyle = body('#8a5a2b'); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#4a2f12'; ctx.stroke();
    ctx.fillStyle = '#4a2f12'; ctx.fillRect(-66, -152, 42, 7); ctx.fillRect(-66, -132, 42, 7);
    text(ctx, '✸', -45, -141, '700 22px Georgia, serif', '#ffd166');
    ctx.strokeStyle = body('#6b4a2f'); ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(-28, -92); ctx.lineTo(-48, -122); ctx.stroke();
  } else { // sailor / brute / admiral — humanoid coats, scaled by kind
    const big = e.kind !== 'sailor';
    const coatColor = e.kind === 'admiral' ? '#1d2f4d' : e.kind === 'brute' ? '#4d3a24' : '#3c4a42';
    ctx.beginPath();
    ctx.moveTo(-38, -162); ctx.quadraticCurveTo(-62, -70, -52, -4);
    ctx.lineTo(56, -4); ctx.quadraticCurveTo(50, -80, 36, -162);
    ctx.quadraticCurveTo(0, -178, -38, -162); ctx.closePath();
    ctx.fillStyle = body(coatColor); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.stroke();
    if (big) { // barnacles / medals
      ctx.fillStyle = flash ? '#fff' : (e.kind === 'admiral' ? PAL.gold : '#cbbfa5');
      for (const [bx, by, br] of [[-26, -120, 8], [22, -96, 10], [-14, -64, 7], [30, -140, 6]]) {
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = body(coatColor); ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(-36, -146); ctx.lineTo(-76, -96); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, -146); ctx.lineTo(78, -110); ctx.stroke();
    ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 6; // cutlass
    ctx.beginPath(); ctx.moveTo(78, -110); ctx.lineTo(122, -162); ctx.stroke();
    ctx.fillStyle = body(e.kind === 'admiral' ? '#9fc4c9' : '#b9c9c2'); // drowned-pale head
    ctx.beginPath(); ctx.arc(0, -192, 27, 0, Math.PI * 2); ctx.fill();
    if (e.kind === 'admiral') { // tentacle beard
      ctx.strokeStyle = body('#2e7d8c'); ctx.lineWidth = 9;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(i * 11, -176);
        ctx.quadraticCurveTo(i * 16, -140, i * 20 + Math.sin(G.time * 2.4 + i) * 6, -112); ctx.stroke();
      }
    }
    ctx.fillStyle = '#101c26'; // hat
    ctx.beginPath(); ctx.ellipse(0, -212, big ? 56 : 46, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-32, -212); ctx.quadraticCurveTo(0, -252, 32, -212); ctx.closePath(); ctx.fill();
    if (e.kind === 'admiral') {
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, -212, 56, 12, 0, 0, Math.PI); ctx.stroke();
      text(ctx, '♛', 0, -234, '700 24px Georgia, serif', PAL.gold);
    }
    ctx.fillStyle = '#aef3ff'; // ghost-light eyes
    ctx.beginPath(); ctx.arc(-9, -194, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -194, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawFx(ctx) {
  for (const p of G.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of G.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
    shadowText(ctx, f.text, f.x, f.y, `800 ${f.size}px Georgia, serif`, f.color);
  }
  ctx.globalAlpha = 1;
}
