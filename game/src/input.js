// input.js — mouse and keyboard: click cards, click targets, end the turn.
import { G } from './state.js';
import { tryPlayCard, endTurn } from './combat.js';
import { initAudio, sfx } from './audio.js';

export function attachInput(canvas) {
  const toGame = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (canvas.width / rect.width),
      y: (ev.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  canvas.addEventListener('pointermove', (ev) => { G.mouse = toGame(ev); });

  canvas.addEventListener('pointerdown', (ev) => {
    initAudio();
    const { x, y } = toGame(ev);
    G.mouse = { x, y };
    handleClick(x, y);
  });

  window.addEventListener('keydown', (ev) => {
    initAudio();
    const key = ev.key.toLowerCase();
    if (key === 'm' && (G.screen === 'combat' || G.showMap)) { G.showMap = !G.showMap; return; }
    if (G.showMap) { if (key === 'escape') G.showMap = false; return; }
    if (G.screen !== 'combat') return;
    if (key >= '1' && key <= '9') tryPlayCard(Number(key) - 1);
    else if (key === 'e' || key === ' ' || key === 'enter') { ev.preventDefault(); endTurn(); }
    else if (key === 'escape') G.selected = -1;
  });
}

export function handleClick(x, y) {
  // Buttons first (topmost registered last wins), then enemies, then hand cards.
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const b = G.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.action === 'endTurn') endTurn();
      else if (typeof b.action === 'function') b.action();
      return;
    }
  }
  if (G.screen !== 'combat' || G.showMap) return;
  if (G.selected >= 0) {
    for (const r of G.enemyRects) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        tryPlayCard(G.selected, G.enemies.indexOf(r.enemy));
        return;
      }
    }
  }
  for (let i = G.cardRects.length - 1; i >= 0; i--) {
    const r = G.cardRects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      if (G.selected === r.index) G.selected = -1;
      else tryPlayCard(r.index);
      return;
    }
  }
  if (G.selected >= 0) { G.selected = -1; sfx.click(); }
}
