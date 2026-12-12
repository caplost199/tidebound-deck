// config.js — canvas size, palette and tuning constants for Tidebound Deck.
export const W = 1280;
export const H = 720;

export const PAL = {
  ink: '#0a1622', deep: '#0d2436', sea: '#123a52', teal: '#1b6f7a',
  foam: '#bfe8dd', gold: '#f2c14e', goldDark: '#b8862b', parchment: '#f3e5c3',
  blood: '#e4572e', red: '#d64545', violet: '#9b6dd6', green: '#5fbf77',
  blue: '#4fa3e3', bone: '#e8e3d3', dim: '#8fb3c7', cardEdge: '#2a1c10',
};

export const TUNING = {
  playerHp: 72,
  energyPerTurn: 3,
  handSize: 5,
  startGold: 60,
  floors: 8,            // map rows before the boss row
  restHealFrac: 0.3,
  shopHealCost: 35,
  shopRemoveCost: 50,
};

export const FONT = {
  title: '700 64px Georgia, "Times New Roman", serif',
  big: '700 34px Georgia, serif',
  mid: '700 22px Georgia, serif',
  body: '600 17px "Segoe UI", system-ui, sans-serif',
  small: '600 14px "Segoe UI", system-ui, sans-serif',
  tiny: '700 12px "Segoe UI", system-ui, sans-serif',
};
