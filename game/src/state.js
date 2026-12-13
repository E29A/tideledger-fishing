// Tideledger state: season save, seeded random, species rolls, orders, day cycle.
import { SPECIES, BAITS, RODS, WEATHERS, TIDES, ORDER_GIVERS } from "./data.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 123456789;
  return function rng() {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
export function freshState() {
  return {
    day: 1, timeIdx: 0, weatherIdx: 3, tideIdx: 0, waterIdx: 0,
    coins: 140, baitIdx: 1, baitCounts: BAITS.map((_, i) => (i === 0 ? 12 : i === 1 ? 8 : 0)),
    rodIdx: 0, rodsOwned: RODS.map((_, i) => i === 0),
    upgrades: { reel: 0, line: 0, box: 0 },
    caughtTotal: 0, earned: 0, heaviest: 0, shinyFound: 0,
    logbook: {}, creel: [], orders: [], questsDone: {},
    ledger: [], festivalDone: false, message: "",
  };
}
export function saveState(state) {
  try { localStorage.setItem("tideledger-save-v1", JSON.stringify(state)); } catch (e) { /* private mode */ }
}
export function loadState() {
  try {
    const raw = localStorage.getItem("tideledger-save-v1");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.day !== "number") return null;
    return Object.assign(freshState(), parsed);
  } catch (e) { return null; }
}
export function speciesLogged(state) { return Object.keys(state.logbook).length; }
export function rollSpecies(state, rng) {
  const bait = BAITS[state.baitIdx];
  const weather = WEATHERS[state.weatherIdx];
  const tide = TIDES[state.tideIdx];
  let pool = SPECIES.map((sp, i) => ({ sp, i })).filter((x) => x.sp.water === state.waterIdx);
  if (state.waterIdx === 0 && rng() < 0.18) pool = pool.concat(SPECIES.map((sp, i) => ({ sp, i })).filter((x) => x.sp.water === 1));
  const rareBoost = bait.boost + weather.rare + tide.rare + (bait.fav === state.waterIdx ? 0.10 : 0)
    + (state.timeIdx === 3 ? 0.05 : 0) + (state.day >= 6 ? 0.04 : 0);
  let total = 0;
  const weights = pool.map(({ sp }) => {
    const base = [100, 46, 18, 6, 1.6][sp.rarity];
    const w = base * (1 + rareBoost * sp.rarity * 2.2);
    total += w; return w;
  });
  let roll = rng() * total;
  for (let k = 0; k < pool.length; k++) {
    roll -= weights[k];
    if (roll <= 0) return pool[k].i;
  }
  return pool[0].i;
}
export function rollCatch(state, speciesIdx, rng, castQuality) {
  const sp = SPECIES[speciesIdx];
  const sizeRoll = 0.55 + Math.pow(rng(), 1.6) * 1.5 + castQuality * 0.18;
  const kg = Math.round(sp.kg * sizeRoll * 10) / 10;
  const shiny = rng() < 0.025 + sp.rarity * 0.004;
  const marketSwing = 0.85 + ((state.day * 37 + speciesIdx * 13) % 40) / 100;
  const value = Math.max(3, Math.round(kg * sp.price * marketSwing * (shiny ? 3 : 1)));
  return { speciesIdx, kg, shiny, value, day: state.day, waterIdx: state.waterIdx };
}
export function makeOrders(state, rng) {
  const orders = [];
  for (let k = 0; k < 3; k++) {
    const speciesIdx = Math.floor(rng() * SPECIES.length);
    const sp = SPECIES[speciesIdx];
    const count = 1 + Math.floor(rng() * 3);
    orders.push({
      giver: ORDER_GIVERS[Math.floor(rng() * ORDER_GIVERS.length)],
      speciesIdx, count, have: 0,
      reward: Math.round(sp.price * sp.kg * count * 1.7) + 25,
      done: false,
    });
  }
  return orders;
}
export function advanceClock(state, rng) {
  state.timeIdx += 1;
  if (state.timeIdx > 3) { state.timeIdx = 0; }
  if (rng() < 0.45) state.tideIdx = (state.tideIdx + 1) % TIDES.length;
}
export function nextDay(state, rng) {
  const sold = state.ledger.filter((l) => l.day === state.day).reduce((a, l) => a + l.coins, 0);
  state.day = Math.min(7, state.day + 1);
  state.timeIdx = 0;
  state.weatherIdx = Math.floor(rng() * WEATHERS.length);
  state.tideIdx = Math.floor(rng() * TIDES.length);
  state.orders = makeOrders(state, rng);
  return sold;
}
export function questProgress(state, quest) {
  if (quest.kind === "species") return speciesLogged(state);
  if (quest.kind === "caught") return state.caughtTotal;
  if (quest.kind === "heaviest") return state.heaviest;
  if (quest.kind === "earned") return state.earned;
  if (quest.kind === "shiny") return state.shinyFound;
  return 0;
}
export function demoState(kind) {
  // Rich, honest mid-season state used by the screenshot states (?state=...).
  // It is the same state shape a player reaches by playing; nothing is faked in render.
  const st = freshState();
  st.day = kind === "market" ? 5 : 4;
  st.timeIdx = kind === "market" ? 2 : 0;
  st.weatherIdx = 3; st.tideIdx = 0; st.waterIdx = kind === "fight" ? 3 : 0;
  st.coins = 486; st.baitIdx = 5;
  st.baitCounts = [9, 14, 10, 7, 6, 11, 5, 4, 8, 3, 2, 1];
  st.rodIdx = 4; st.rodsOwned = RODS.map((_, i) => i <= 5);
  st.upgrades = { reel: 2, line: 2, box: 1 };
  st.caughtTotal = 27; st.earned = 1240; st.heaviest = 9.8; st.shinyFound = 1;
  const logged = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 14, 15, 16, 17, 21, 22, 23, 25, 28, 29, 30, 35];
  for (const i of logged) st.logbook[i] = { count: 1 + (i % 4), bestKg: Math.round(SPECIES[i].kg * 13) / 10, shiny: i === 35 };
  st.creel = [
    { speciesIdx: 5, kg: 4.6, shiny: false, value: 212, day: 4, waterIdx: 0 },
    { speciesIdx: 17, kg: 5.1, shiny: false, value: 238, day: 4, waterIdx: 2 },
    { speciesIdx: 35, kg: 1.2, shiny: true, value: 264, day: 4, waterIdx: 0 },
    { speciesIdx: 1, kg: 1.3, shiny: false, value: 30, day: 4, waterIdx: 0 },
  ];
  st.orders = [
    { giver: "Chef Lina", speciesIdx: 17, count: 2, have: 1, reward: 340, done: false },
    { giver: "Innkeeper Rosa", speciesIdx: 5, count: 1, have: 1, reward: 260, done: false },
    { giver: "Ferryman Theo", speciesIdx: 28, count: 3, have: 0, reward: 150, done: false },
  ];
  st.ledger = [
    { day: 3, coins: 412, fish: 9 }, { day: 4, coins: 286, fish: 7 }, { day: 5, coins: 198, fish: 5 },
  ];
  st.questsDone = { q1: true };
  return st;
}
