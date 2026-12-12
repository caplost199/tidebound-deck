// main.js — boot, canvas scaling, the frame loop, screenshot staging hook.
import { G, tickFx } from './state.js';
import { W, H } from './config.js';
import { draw } from './render.js';
import { drawMapOverlay } from './screens.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
attachInput(canvas);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, Number(params.get('seed') || 7));
  draw(ctx); // one frozen frame; the screenshot director captures exactly this
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (const e of G.enemies) if (e.flash > 0) e.flash -= dt;
    tickFx(dt);
    draw(ctx);
    if (G.showMap) drawMapOverlay(ctx);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Exposed for automated playtests (state inspection only).
window.__tidebound = G;
