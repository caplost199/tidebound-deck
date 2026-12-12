// hud.js — shared UI drawing: top bar, buttons, pills, HP bars, energy orb, piles.
import { G } from './state.js';
import { W, PAL, FONT } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function shadowText(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillText(str, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// Draw a button and register its hit-box for input.js. Returns nothing.
export function button(ctx, x, y, w, h, label, action, opts = {}) {
  const hover = !opts.disabled && G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  const base = opts.color || PAL.teal;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = hover ? 16 : 8; ctx.shadowOffsetY = 3;
  rr(ctx, x, y, w, h, 12);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, opts.disabled ? '#3a4a55' : hover ? '#2a93a3' : base);
  grad.addColorStop(1, opts.disabled ? '#26333c' : '#0e3a44');
  ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2; ctx.strokeStyle = opts.disabled ? '#54656f' : PAL.gold; ctx.stroke();
  ctx.restore();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.font || FONT.mid, opts.disabled ? '#93a5ae' : '#fff7e0');
  if (!opts.disabled) G.buttons.push({ x, y, w, h, action });
}

export function pill(ctx, x, y, label, color, font = FONT.small) {
  ctx.font = font;
  const w = ctx.measureText(label).width + 22;
  rr(ctx, x - w / 2, y - 15, w, 30, 15);
  ctx.fillStyle = 'rgba(6,20,30,0.88)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke();
  text(ctx, label, x, y + 1, font, '#ffffff');
  return w;
}

export function hpBar(ctx, cx, y, w, hp, maxHp, block = 0) {
  const h = 22;
  rr(ctx, cx - w / 2, y, w, h, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    rr(ctx, cx - w / 2 + 2, y + 2, (w - 4) * frac, h - 4, 6);
    const grad = ctx.createLinearGradient(cx - w / 2, y, cx + w / 2, y);
    grad.addColorStop(0, frac > 0.35 ? '#c0392b' : '#e4572e');
    grad.addColorStop(1, frac > 0.35 ? '#e4572e' : '#ff8c42');
    ctx.fillStyle = grad; ctx.fill();
  }
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  rr(ctx, cx - w / 2, y, w, h, 8); ctx.stroke();
  text(ctx, `♥ ${hp} / ${maxHp}`, cx, y + h / 2 + 1, '700 15px "Segoe UI", sans-serif', '#ffffff');
  if (block > 0) {
    // shield badge overlapping the bar's left end
    const bx = cx - w / 2 - 4, by = y + h / 2;
    ctx.beginPath();
    ctx.moveTo(bx, by - 17); ctx.lineTo(bx + 15, by - 11); ctx.lineTo(bx + 15, by + 4);
    ctx.quadraticCurveTo(bx + 15, by + 14, bx, by + 19);
    ctx.quadraticCurveTo(bx - 15, by + 14, bx - 15, by + 4);
    ctx.lineTo(bx - 15, by - 11); ctx.closePath();
    ctx.fillStyle = PAL.blue; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#dff2ff'; ctx.stroke();
    text(ctx, String(block), bx, by + 1, '800 16px "Segoe UI", sans-serif', '#ffffff');
  }
}

export function drawTopBar(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, 54);
  grad.addColorStop(0, 'rgba(5,18,28,0.96)');
  grad.addColorStop(1, 'rgba(8,30,44,0.92)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = PAL.goldDark; ctx.fillRect(0, 54, W, 2);
  shadowText(ctx, '⚓ TIDEBOUND DECK', 22, 28, '700 24px Georgia, serif', PAL.gold, 'left');
  const floorLabel = G.floor < 0 ? 'Charting course' : G.floor >= 8 ? 'THE ADMIRAL' : `Floor ${G.floor + 1} / 9`;
  text(ctx, floorLabel, 430, 28, FONT.body, PAL.foam);
  text(ctx, `♥ ${G.hp}/${G.maxHp}`, 620, 28, FONT.body, '#ff9d9d');
  text(ctx, `◉ ${G.gold} gold`, 760, 28, FONT.body, PAL.gold);
  text(ctx, `Deck: ${G.deck.length} cards`, 920, 28, FONT.body, PAL.foam);
  if (G.screen === 'combat') text(ctx, `Turn ${G.turn}`, 1075, 28, FONT.body, PAL.dim);
  text(ctx, 'M = map · Esc = cancel', 1258, 28, FONT.tiny, PAL.dim, 'right');
}

export function drawEnergyOrb(ctx, x, y) {
  const pulse = 1 + Math.sin(G.time * 3) * 0.04;
  ctx.save();
  ctx.translate(x, y); ctx.scale(pulse, pulse);
  const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 66);
  glow.addColorStop(0, 'rgba(242,193,78,0.55)');
  glow.addColorStop(1, 'rgba(242,193,78,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.fill();
  const grad = ctx.createRadialGradient(-14, -16, 6, 0, 0, 52);
  grad.addColorStop(0, '#ffe9a8'); grad.addColorStop(0.55, PAL.gold); grad.addColorStop(1, '#9a6a14');
  ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2);
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#6e4c0d'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 41, 0, Math.PI * 2);
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.stroke();
  text(ctx, `${G.energy}/${G.maxEnergy}`, 0, -6, '800 34px Georgia, serif', '#4a3205');
  text(ctx, 'ENERGY', 0, 22, '800 13px "Segoe UI", sans-serif', '#6e4c0d');
  ctx.restore();
}

// A face-down card pile with its count — deck on the left, discard on the right.
export function drawPile(ctx, x, y, count, label, faceUp = false) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(faceUp ? 0.06 : -0.06);
  for (let i = 2; i >= 0; i--) {
    rr(ctx, -42 + i * 3, -58 - i * 3, 84, 116, 9);
    ctx.fillStyle = i === 0 ? (faceUp ? '#5a4632' : '#14424f') : '#0c2c38';
    ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = PAL.goldDark; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, -12, 24, 0, Math.PI * 2);
  ctx.lineWidth = 2.5; ctx.strokeStyle = PAL.gold; ctx.stroke();
  text(ctx, '⚓', 0, -11, '700 26px Georgia, serif', PAL.gold);
  text(ctx, String(count), 0, 30, '800 26px Georgia, serif', '#ffffff');
  ctx.restore();
  text(ctx, label, x, y + 76, '800 14px "Segoe UI", sans-serif', PAL.foam);
}
