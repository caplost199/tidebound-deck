// cards.js — the card pool. Effects are data; combat.js resolves them.
// Fields: dmg/hits (per hit), block, draw, energy, vuln, weak, poison,
// strength, dex, heal, selfDmg, gold, aoe, randomHits, exhaust, power flags.
export const RARITY = {
  starter: { label: 'STARTER', color: '#8fb3c7' },
  common: { label: 'COMMON', color: '#bfe8dd' },
  uncommon: { label: 'UNCOMMON', color: '#4fa3e3' },
  rare: { label: 'RARE', color: '#f2c14e' },
};
export const TYPE_COLOR = { attack: '#d64545', skill: '#1b6f7a', power: '#9b6dd6' };

export const CARDS = {
  slash:      { name: 'Cutlass Slash', cost: 1, type: 'attack', rarity: 'starter', icon: 'sword', dmg: 6, text: 'Deal 6 damage.' },
  guard:      { name: 'Plank Guard', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield', block: 5, text: 'Gain 5 Block.' },
  harpoon:    { name: 'Harpoon Throw', cost: 1, type: 'attack', rarity: 'common', icon: 'harpoon', dmg: 9, text: 'Deal 9 damage.' },
  riptide:    { name: 'Riptide', cost: 1, type: 'attack', rarity: 'common', icon: 'wave', dmg: 5, draw: 1, text: 'Deal 5 damage.\nDraw 1 card.' },
  barnacle:   { name: 'Barnacle Bite', cost: 1, type: 'attack', rarity: 'common', icon: 'shell', dmg: 4, poison: 3, text: 'Deal 4 damage.\nApply 3 Brine Rot.' },
  salt:       { name: 'Salt in the Wound', cost: 1, type: 'attack', rarity: 'common', icon: 'salt', dmg: 3, vuln: 2, text: 'Deal 3 damage.\nApply 2 Vulnerable.' },
  rigging:    { name: 'Ghost Rigging', cost: 1, type: 'skill', rarity: 'common', icon: 'rope', block: 8, text: 'Gain 8 Block.' },
  bilge:      { name: 'Bilge Pump', cost: 1, type: 'skill', rarity: 'common', icon: 'pump', heal: 4, block: 3, text: 'Heal 4 HP.\nGain 3 Block.' },
  chart:      { name: 'Chart the Course', cost: 1, type: 'skill', rarity: 'common', icon: 'map', draw: 3, text: 'Draw 3 cards.' },
  quickrig:   { name: 'Quick Rigging', cost: 0, type: 'skill', rarity: 'common', icon: 'rope', block: 3, draw: 1, text: 'Gain 3 Block.\nDraw 1 card.' },
  plunder:    { name: 'Plunder', cost: 1, type: 'attack', rarity: 'common', icon: 'coin', dmg: 6, gold: 7, text: 'Deal 6 damage.\nGain 7 gold.' },
  fogveil:    { name: 'Fog Veil', cost: 1, type: 'skill', rarity: 'common', icon: 'fog', block: 5, weakAll: 1, text: 'Gain 5 Block.\nALL enemies Weak 1.' },
  splinter:   { name: 'Splinter Volley', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'splinter', dmg: 3, hits: 3, text: 'Deal 3 damage\n3 times.' },
  broadside:  { name: 'Broadside!', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'cannon', dmg: 7, hits: 2, text: 'Deal 7 damage\n2 times.' },
  cannonball: { name: 'Cannonball', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'cannon', dmg: 15, text: 'Deal 15 damage.' },
  grapeshot:  { name: 'Grapeshot', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'shot', dmg: 2, hits: 4, randomHits: true, text: 'Deal 2 damage to a\nrandom enemy 4 times.' },
  whirlpool:  { name: 'Whirlpool', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'wave', dmg: 8, aoe: true, text: 'Deal 8 damage to\nALL enemies.' },
  powderkeg:  { name: 'Powder Keg', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'keg', dmg: 13, selfDmg: 3, text: 'Deal 13 damage.\nLose 3 HP.' },
  kraken:     { name: 'Kraken Grasp', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'tentacle', dmg: 10, weak: 2, text: 'Deal 10 damage.\nApply 2 Weak.' },
  tidesurge:  { name: 'Tide Surge', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'wave', energy: 2, exhaust: true, text: 'Gain 2 Energy.\nExhaust.' },
  bloodtide:  { name: 'Blood Tide', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'drop', selfDmg: 3, energy: 2, draw: 2, exhaust: true, text: 'Lose 3 HP. Gain 2\nEnergy. Draw 2. Exhaust.' },
  reefarmor:  { name: 'Reef Armor', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'shell', block: 13, text: 'Gain 13 Block.' },
  sirensong:  { name: 'Siren Song', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'note', weakAll: 2, vulnAll: 1, exhaust: true, text: 'ALL enemies Weak 2\nand Vulnerable 1. Exhaust.' },
  orders:     { name: "Captain's Orders", cost: 1, type: 'power', rarity: 'uncommon', icon: 'flag', strength: 2, text: 'Gain 2 Strength.\n(attacks hit harder)' },
  ironhull:   { name: 'Iron Hull', cost: 1, type: 'power', rarity: 'uncommon', icon: 'hull', dex: 2, text: 'Gain 2 Dexterity.\n(Block cards +2)' },
  drownedbell:{ name: 'Drowned Bell', cost: 1, type: 'skill', rarity: 'rare', icon: 'bell', poisonAll: 5, exhaust: true, text: 'Apply 5 Brine Rot to\nALL enemies. Exhaust.' },
  anchor:     { name: 'Anchor Drop', cost: 3, type: 'attack', rarity: 'rare', icon: 'anchor', dmg: 23, vuln: 2, text: 'Deal 23 damage.\nApply 2 Vulnerable.' },
  stormlantern:{ name: 'Storm Lantern', cost: 1, type: 'power', rarity: 'rare', icon: 'lantern', lantern: true, text: 'Start each turn with\n+1 Energy.' },
  secondwind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'rare', icon: 'wind', heal: 9, draw: 1, exhaust: true, text: 'Heal 9 HP.\nDraw 1 card. Exhaust.' },
  leviathan:  { name: 'Leviathan Call', cost: 3, type: 'attack', rarity: 'rare', icon: 'tentacle', dmg: 12, aoe: true, weakAll: 1, text: 'Deal 12 damage to ALL\nenemies. ALL Weak 1.' },
};

export const STARTER_DECK = [
  'slash', 'slash', 'slash', 'slash', 'slash',
  'guard', 'guard', 'guard', 'guard', 'riptide',
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// A deck card instance: { id, up } — up = upgraded at a rest site (+damage/+block/+heal).
export function makeCard(id, up = false) { return { id, up }; }
export function cardDef(card) { return CARDS[card.id]; }
export function cardName(card) { return CARDS[card.id].name + (card.up ? '+' : ''); }
export function upgradedText(card) {
  const d = CARDS[card.id];
  if (!card.up) return d.text;
  return d.text
    .replace(/Deal (\d+)/, (_, n) => `Deal ${+n + 3}`)
    .replace(/Gain (\d+) Block/, (_, n) => `Gain ${+n + 3} Block`)
    .replace(/Heal (\d+)/, (_, n) => `Heal ${+n + 3}`);
}
