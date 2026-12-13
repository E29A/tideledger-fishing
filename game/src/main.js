// Tideledger main: game loop, cast/hook/fight logic, input, market actions, save.
import { SPECIES, BAITS, RODS, UPGRADES, WATERS, WEATHERS, TIDES, QUESTS } from "./data.js";
import { makeRng, freshState, saveState, loadState, rollSpecies, rollCatch, makeOrders, advanceClock, nextDay, questProgress, demoState, speciesLogged } from "./state.js";
import { W, H, drawPierScene, drawFightScene, drawHUD, drawWatersStrip, drawHintBar, drawToast, drawCastArc } from "./render.js";
import { drawCatchPanel, drawMarketPanel, drawHelpPanel, drawFestivalPanel, drawLogbookGrid } from "./panels.js";
import { unlockAudio, toggleMute, sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get("seed") || "20261214", 10);
const rng = makeRng(seed);
const shotState = params.get("state");

const G = {
  state: null, mode: "pier", phase: "aim", power: 0, chargeDir: 1,
  rodAngle: -0.72, rodBend: 0, bobber: { x: 900, y: 398 }, castQuality: 0.5,
  waitT: 0, biteWindow: 0, pendingSpecies: 0, fight: null, lastCatch: null,
  buttons: [], toast: "", toastT: 0, showHelp: false, showLog: false, mouse: { x: 900, y: 300 },
  holding: false, time: 0,
};
function toast(msg) { G.toast = msg; G.toastT = 3.2; }
function persist() { if (!shotState) saveState(G.state); }
function checkQuests() {
  for (const q of QUESTS) {
    if (!G.state.questsDone[q.id] && questProgress(G.state, q) >= q.target) {
      G.state.questsDone[q.id] = true;
      G.state.coins += q.reward;
      toast("Quest complete: " + q.text + "  +" + q.reward + " coins!");
      sfx("coin");
    }
  }
}
function startSeason() {
  G.state = freshState();
  G.state.orders = makeOrders(G.state, rng);
  G.mode = "pier"; G.phase = "aim";
  toast("Day 1: Old Bram Cask nods. “Seven days, Wren. Make the ledger sing.”");
  persist();
}
function setupShotState(kind) {
  G.state = demoState(kind);
  if (kind === "cast") { G.mode = "pier"; G.phase = "charge"; G.power = 0.68; G.rodAngle = -0.95; G.rodBend = 0.5; }
  if (kind === "fight") {
    G.mode = "fight";
    G.fight = { speciesIdx: 26, kg: 13.9, shiny: false, tension: 0.62, progress: 54, surge: 0, surgeT: 2.4, reeling: true, value: 1084 };
  }
  if (kind === "catch") {
    G.mode = "catch";
    G.lastCatch = { speciesIdx: 35, kg: 1.2, shiny: true, value: 264, isNew: true };
  }
  if (kind === "market") { G.mode = "market"; G.state.timeIdx = 2; }
}
// ---- core loop actions ----
function beginCharge() {
  if (G.mode !== "pier" || G.phase !== "aim") return;
  if (G.state.baitCounts[G.state.baitIdx] <= 0) {
    toast("Out of " + BAITS[G.state.baitIdx].name + "! Press B for bait or M for the market.");
    sfx("error"); return;
  }
  G.phase = "charge"; G.power = 0; G.chargeDir = 1;
}
function releaseCast() {
  if (G.phase !== "charge") return;
  const st = G.state;
  st.baitCounts[st.baitIdx] -= 1;
  G.castQuality = Math.min(1, G.power * RODS[st.rodIdx].power);
  G.bobber = { x: 520 + G.castQuality * 640, y: 398 };
  G.phase = "wait";
  const bait = BAITS[st.baitIdx];
  const speed = bait.speed * WEATHERS[st.weatherIdx].bite * TIDES[st.tideIdx].bite
    * (bait.fav === st.waterIdx ? 1.25 : 1) * (0.8 + G.castQuality * 0.45);
  G.waitT = (2.2 + rng() * 4.2) / speed;
  G.pendingSpecies = rollSpecies(st, rng);
  sfx("cast"); setTimeout(() => sfx("splash"), 260);
  toast("Cast into " + WATERS[st.waterIdx].name + " with " + bait.name + "… watch the bobber.");
  persist();
}
function tryHook() {
  if (G.phase === "bite") {
    const st = G.state;
    const rolled = rollCatch(st, G.pendingSpecies, rng, G.castQuality);
    G.fight = {
      speciesIdx: rolled.speciesIdx, kg: rolled.kg, shiny: rolled.shiny, value: rolled.value,
      tension: 0.3, progress: 8, surge: 0, surgeT: 1.6 + rng() * 2, reeling: false,
    };
    G.mode = "fight"; G.phase = "fight";
    sfx("hook");
  } else if (G.phase === "wait" || G.phase === "nibble") {
    G.phase = "aim"; toast("Too soon — you yanked the bait away. Cast again.");
    sfx("error"); advanceClock(G.state, rng); persist();
  }
}
function landCatch() {
  const st = G.state, f = G.fight;
  const isNew = !st.logbook[f.speciesIdx];
  const entry = st.logbook[f.speciesIdx] || { count: 0, bestKg: 0, shiny: false };
  entry.count += 1; entry.bestKg = Math.max(entry.bestKg, f.kg); entry.shiny = entry.shiny || f.shiny;
  st.logbook[f.speciesIdx] = entry;
  st.caughtTotal += 1;
  st.heaviest = Math.max(st.heaviest, f.kg);
  if (f.shiny) st.shinyFound += 1;
  st.creel.push({ speciesIdx: f.speciesIdx, kg: f.kg, shiny: f.shiny, value: f.value, day: st.day, waterIdx: st.waterIdx });
  G.lastCatch = { speciesIdx: f.speciesIdx, kg: f.kg, shiny: f.shiny, value: f.value, isNew };
  G.mode = "catch"; G.phase = "aim"; G.fight = null;
  advanceClock(st, rng);
  sfx("catch"); checkQuests(); persist();
}
function loseFish(reason) {
  G.mode = "pier"; G.phase = "aim"; G.fight = null;
  toast(reason); sfx("snap"); advanceClock(G.state, rng); persist();
}
function updateFight(dt) {
  const st = G.state, f = G.fight, sp = SPECIES[f.speciesIdx];
  const rod = RODS[st.rodIdx];
  const strength = 0.55 + sp.rarity * 0.22 + f.kg * 0.028;
  f.surgeT -= dt;
  if (f.surgeT <= 0 && f.surge <= 0) { f.surge = 0.9 + rng() * 0.7; f.surgeT = 2.2 + rng() * 2.4; }
  if (f.surge > 0) f.surge -= dt;
  const lineStrength = rod.control * (1 + st.upgrades.line * 0.14);
  if (f.reeling) {
    const reelSpeed = rod.reel * (1 + st.upgrades.reel * 0.12);
    f.progress += dt * 13 * reelSpeed / strength * (f.surge > 0 ? 0.35 : 1);
    f.tension += dt * (0.34 * strength / lineStrength) * (f.surge > 0 ? 1.9 : 1);
    if (Math.random() < dt * 9) sfx("reel");
  } else {
    f.tension -= dt * 0.42;
    f.progress -= dt * 1.6 * strength;
  }
  if (f.surge > 0 && !f.reeling) f.tension += dt * 0.10;
  f.tension = Math.max(0.04, f.tension);
  f.progress = Math.max(0, f.progress);
  G.rodBend = f.tension;
  if (f.tension >= 1) { loseFish("SNAP! The line gave way — release sooner when it surges."); return; }
  if (f.progress >= 100) landCatch();
}
function updatePier(dt) {
  if (G.phase === "charge") {
    G.power += dt * 0.85 * G.chargeDir;
    if (G.power >= 1) { G.power = 1; G.chargeDir = -1; }
    if (G.power <= 0) { G.power = 0; G.chargeDir = 1; }
    G.rodAngle = -0.72 - G.power * 0.38; G.rodBend = G.power * 0.7;
  } else if (G.phase === "aim") {
    G.rodAngle += ((-0.72 + Math.sin(G.time * 1.6) * 0.05) - G.rodAngle) * dt * 4;
    G.rodBend *= 0.9;
  } else if (G.phase === "wait" || G.phase === "nibble") {
    G.waitT -= dt;
    if (G.phase === "wait" && G.waitT < 0.9 && G.waitT > 0.35) { G.phase = "nibble"; sfx("nibble"); }
    if (G.waitT <= 0) {
      G.phase = "bite"; G.biteWindow = 0.95 - SPECIES[G.pendingSpecies].rarity * 0.07;
      sfx("bite");
    }
    G.rodBend = 0.18 + Math.sin(G.time * 3) * 0.05;
  } else if (G.phase === "bite") {
    G.biteWindow -= dt; G.rodBend = 0.55;
    if (G.biteWindow <= 0) {
      G.phase = "aim"; toast("It spat the hook. Bite window missed — cast again.");
      sfx("error"); advanceClock(G.state, rng); persist();
    }
  }
}
// ---- market actions ----
function sellAll() {
  const st = G.state;
  if (!st.creel.length) { toast("Creel is empty — catch something first."); sfx("error"); return; }
  const bonus = 1 + st.upgrades.box * 0.10;
  const total = Math.round(st.creel.reduce((a, f) => a + f.value, 0) * bonus);
  const fish = st.creel.length;
  st.creel = []; st.coins += total; st.earned += total;
  const row = st.ledger.find((l) => l.day === st.day);
  if (row) { row.coins += total; row.fish += fish; } else st.ledger.push({ day: st.day, coins: total, fish });
  toast("Sold " + fish + " fish for " + total + " coins. The day ledger grows.");
  sfx("coin"); checkQuests(); persist();
}
function doNextDay() {
  const st = G.state;
  if (st.day >= 7) { G.mode = "festival"; sfx("day"); return; }
  const before = st.day;
  nextDay(st, rng);
  G.mode = "pier"; G.phase = "aim";
  toast("Day " + st.day + " of 7 dawns: " + WEATHERS[st.weatherIdx].name + ", " + TIDES[st.tideIdx].name
    + ". New orders posted." + (st.day === 7 ? " FESTIVAL WEIGH-IN TODAY!" : ""));
  sfx("day"); persist();
  return before;
}
function handleAction(action) {
  const st = G.state;
  unlockAudio();
  if (action.startsWith("water:")) {
    st.waterIdx = parseInt(action.slice(6), 10);
    if (G.mode !== "pier") G.mode = "pier";
    G.phase = "aim";
    toast(WATERS[st.waterIdx].name + " — " + WATERS[st.waterIdx].note + ".");
    persist(); return;
  }
  if (action.startsWith("bait:")) {
    const i = parseInt(action.slice(5), 10), b = BAITS[i];
    if (st.baitCounts[i] > 0 && st.baitIdx !== i) { st.baitIdx = i; toast("Equipped " + b.name + " x" + st.baitCounts[i] + "."); sfx("buy"); }
    else if (st.coins >= b.price) {
      st.coins -= b.price; st.baitCounts[i] += 5; st.baitIdx = i;
      toast("Bought 5x " + b.name + " for " + b.price + " coins."); sfx("coin");
    } else { toast("Need " + b.price + " coins for " + b.name + "."); sfx("error"); }
    persist(); return;
  }
  if (action.startsWith("rod:")) {
    const i = parseInt(action.slice(4), 10), r = RODS[i];
    if (st.rodsOwned[i]) { st.rodIdx = i; toast("Equipped " + r.name + "."); sfx("buy"); }
    else if (st.coins >= r.price) {
      st.coins -= r.price; st.rodsOwned[i] = true; st.rodIdx = i;
      toast("Bought the " + r.name + "! Longer casts, calmer tension."); sfx("coin");
    } else { toast("The " + r.name + " costs " + r.price + " coins."); sfx("error"); }
    persist(); return;
  }
  if (action.startsWith("upgrade:")) {
    const u = UPGRADES.find((x) => x.id === action.slice(8));
    const lvl = st.upgrades[u.id], cost = u.base * (lvl + 1);
    if (lvl >= u.max) { toast(u.name + " is maxed."); sfx("error"); }
    else if (st.coins >= cost) { st.coins -= cost; st.upgrades[u.id] += 1; toast(u.name + " Lv" + st.upgrades[u.id] + " — " + u.note + "."); sfx("coin"); }
    else { toast(u.name + " upgrade needs " + cost + " coins."); sfx("error"); }
    persist(); return;
  }
  if (action.startsWith("order:")) {
    const o = st.orders[parseInt(action.slice(6), 10)];
    if (!o || o.done) return;
    const have = st.creel.filter((f) => f.speciesIdx === o.speciesIdx).length;
    if (have >= o.count) {
      let need = o.count;
      st.creel = st.creel.filter((f) => { if (f.speciesIdx === o.speciesIdx && need > 0) { need -= 1; return false; } return true; });
      o.done = true; st.coins += o.reward; st.earned += o.reward;
      toast(o.giver + " pays " + o.reward + " coins for the " + SPECIES[o.speciesIdx].name + "!");
      sfx("coin"); checkQuests();
    } else {
      toast(o.giver + " wants " + o.count + "x " + SPECIES[o.speciesIdx].name + " — creel has " + have + ".");
      sfx("error");
    }
    persist(); return;
  }
  if (action === "sellAll") sellAll();
  else if (action === "nextDay") doNextDay();
  else if (action === "toMarket") { G.mode = "market"; }
  else if (action === "toPier") { G.mode = "pier"; G.phase = "aim"; }
  else if (action === "closeHelp") G.showHelp = false;
  else if (action === "newSeason") startSeason();
}
// ---- input ----
function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}
function pressDown(pos) {
  unlockAudio();
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const b = G.buttons[i];
    if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
      handleAction(b.action); return;
    }
  }
  if (G.showHelp) { G.showHelp = false; return; }
  if (G.mode === "pier") {
    if (G.phase === "aim") { G.holding = true; beginCharge(); }
    else tryHook();
  } else if (G.mode === "fight" && G.fight) G.fight.reeling = true;
}
function pressUp() {
  if (G.mode === "pier" && G.phase === "charge" && G.holding) releaseCast();
  G.holding = false;
  if (G.mode === "fight" && G.fight) G.fight.reeling = false;
}
canvas.addEventListener("mousedown", (ev) => pressDown(canvasPos(ev)));
window.addEventListener("mouseup", pressUp);
canvas.addEventListener("mousemove", (ev) => { G.mouse = canvasPos(ev); });
window.addEventListener("keydown", (ev) => {
  if (ev.repeat) return;
  unlockAudio();
  const k = ev.key.toLowerCase();
  if (k === " " || k === "spacebar") {
    ev.preventDefault();
    if (G.mode === "pier" && G.phase === "aim") { G.holding = true; beginCharge(); }
    else if (G.mode === "pier") tryHook();
    else if (G.mode === "fight" && G.fight) G.fight.reeling = true;
  }
  else if (k >= "1" && k <= "5") handleAction("water:" + (parseInt(k, 10) - 1));
  else if (k === "b") {
    const st = G.state;
    for (let n = 1; n <= BAITS.length; n++) {
      const i = (st.baitIdx + n) % BAITS.length;
      if (st.baitCounts[i] > 0) { st.baitIdx = i; toast("Bait: " + BAITS[i].name + " x" + st.baitCounts[i]); break; }
    }
    persist();
  }
  else if (k === "m") G.mode = G.mode === "market" ? "pier" : "market";
  else if (k === "l") G.showLog = !G.showLog;
  else if (k === "h") G.showHelp = !G.showHelp;
  else if (k === "s" && G.mode === "market") sellAll();
  else if (k === "n" && G.mode === "market") doNextDay();
  else if (k === "enter") { if (G.mode === "catch" || G.mode === "market") { G.mode = "pier"; G.phase = "aim"; } }
  else if (k === "0") toast(toggleMute() ? "Sound muted." : "Sound on.");
  else if (k === "arrowleft" && G.mode === "pier") handleAction("water:" + Math.max(0, G.state.waterIdx - 1));
  else if (k === "arrowright" && G.mode === "pier") handleAction("water:" + Math.min(4, G.state.waterIdx + 1));
});
window.addEventListener("keyup", (ev) => {
  if (ev.key === " ") pressUp();
});
// ---- draw ----
function hintText() {
  if (G.mode === "fight") return "FIGHT: HOLD mouse / SPACE to reel · RELEASE on surge or red tension · land it before the line snaps";
  if (G.mode === "catch") return "Catch counted in the logbook · Enter = keep fishing · M = dusk market";
  if (G.mode === "market") return "Market: click bait / rods / orders · S sell creel · N next day · Enter back to pier";
  if (G.phase === "charge") return "Release to cast — farther casts meet bigger fish";
  if (G.phase === "bite") return "BITE! Click / SPACE NOW to hook!";
  if (G.phase === "wait" || G.phase === "nibble") return "Watch the bobber… nibbles tease, only BITE! counts";
  return "HOLD mouse / SPACE to charge cast · 1-5 waters · B bait · L logbook · M market · H help";
}
function draw() {
  G.buttons = [];
  const t = G.time;
  if (G.mode === "fight") drawFightScene(ctx, G, t);
  else drawPierScene(ctx, G, t);
  if (G.mode === "catch") drawCatchPanel(ctx, G, t);
  if (G.mode === "market") drawMarketPanel(ctx, G, t);
  if (G.mode === "festival") drawFestivalPanel(ctx, G, t);
  drawHUD(ctx, G);
  if (G.mode === "pier") { drawWatersStrip(ctx, G); if (G.phase === "aim" || G.phase === "charge") drawCastArc(ctx, G, t); }
  if (G.showLog && G.mode === "pier") drawLogbookGrid(ctx, G, 330, 214, 620, t);
  drawToast(ctx, G);
  if (G.mode !== "fight") drawHintBar(ctx, G, hintText());
  if (G.showHelp) drawHelpPanel(ctx, G);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now; G.time += dt;
  if (G.toastT > 0) G.toastT -= dt;
  if (!shotState) {
    if (G.mode === "pier") updatePier(dt);
    if (G.mode === "fight" && G.fight) updateFight(dt);
  }
  draw();
  requestAnimationFrame(frame);
}
// ---- boot ----
if (shotState) setupShotState(shotState);
else {
  G.state = loadState() || freshState();
  if (!G.state.orders || !G.state.orders.length) G.state.orders = makeOrders(G.state, rng);
  if (params.get("help") === "1") G.showHelp = true;
}
draw();
requestAnimationFrame(frame);
// Test hook: lets a headless smoke test drive the real loop (cast to next day).
window.__tideledger = {
  G, handleAction, beginCharge, releaseCast, tryHook, sellAll, doNextDay,
  speciesCount: SPECIES.length, baitCount: BAITS.length, rodCount: RODS.length, waterCount: WATERS.length,
  logged: () => speciesLogged(G.state),
};
