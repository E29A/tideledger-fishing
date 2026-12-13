// Tideledger panels: catch card + 36-species logbook, dusk market, help overlay.
import { SPECIES, BAITS, RODS, UPGRADES, WATERS, RARITY, RARITY_COL, QUESTS, HARBOUR_MASTER } from "./data.js";
import { speciesLogged, questProgress } from "./state.js";
import { W, H, rr, panel, txt, outlined, drawFish } from "./render.js";

export function drawButton(c, G, x, y, w, h, label, action, fill, col, size) {
  rr(c, x, y, w, h, 12); c.fillStyle = fill || "#ffd166"; c.fill();
  c.lineWidth = 3; c.strokeStyle = "#0d2f3f"; c.stroke();
  txt(c, label, x + w / 2, y + h / 2 + 1, size || 21, col || "#123c4d", "center", 900);
  G.buttons.push({ x, y, w, h, action });
}
export function drawLogbookGrid(c, G, x, y, w, t) {
  const st = G.state;
  panel(c, x, y, w, 452, "rgba(255,251,235,0.98)", "#8a5a33");
  txt(c, "LOGBOOK — " + speciesLogged(st) + " / 36 SPECIES", x + w / 2, y + 30, 27, "#5d3a1a", "center", 900);
  txt(c, "5 waters · rarity borders · ★ = shiny found", x + w / 2, y + 60, 16, "#7f5539", "center", 700);
  const cols = 6, cw = (w - 36) / cols, ch = 58;
  SPECIES.forEach((sp, i) => {
    const cx = x + 18 + (i % cols) * cw, cy = y + 78 + Math.floor(i / cols) * (ch + 4);
    const entry = st.logbook[i];
    rr(c, cx + 3, cy, cw - 6, ch, 9);
    c.fillStyle = entry ? "#dff3ff" : "#e8e2d4"; c.fill();
    c.lineWidth = 3; c.strokeStyle = RARITY_COL[sp.rarity]; c.stroke();
    drawFish(c, cx + cw / 2, cy + 22, 54, sp, false, t + i, !!(entry && entry.shiny), !entry);
    txt(c, entry ? sp.name.split(" ").slice(-1)[0] + " x" + entry.count : "???", cx + cw / 2, cy + 47, 13, entry ? "#123c4d" : "#9a8f7a", "center", 800);
    if (entry && entry.shiny) txt(c, "★", cx + cw - 14, cy + 12, 17, "#e07a00", "center", 900);
  });
}
export function drawCatchPanel(c, G, t) {
  const st = G.state, f = G.lastCatch, sp = SPECIES[f.speciesIdx];
  c.fillStyle = "rgba(8,38,54,0.45)"; c.fillRect(0, 100, W, H - 100);
  panel(c, 36, 128, 560, 520, "rgba(255,251,235,0.99)", RARITY_COL[sp.rarity]);
  txt(c, f.isNew ? "NEW SPECIES LOGGED!" : "CAUGHT!", 316, 166, 38, "#e07a00", "center", 900);
  txt(c, (f.shiny ? "★ SHINY ★ " : "") + sp.name, 316, 208, 36, "#123c4d", "center", 900);
  txt(c, RARITY[sp.rarity] + " · " + WATERS[sp.water].name + " · Day " + st.day, 316, 240, 20, RARITY_COL[sp.rarity], "center", 900);
  // water tank with the fish
  const grad = c.createLinearGradient(0, 262, 0, 452);
  grad.addColorStop(0, "#39b5d6"); grad.addColorStop(1, "#0d5d80");
  rr(c, 66, 262, 500, 190, 16); c.fillStyle = grad; c.fill();
  c.strokeStyle = "#0d2f3f"; c.lineWidth = 3; c.stroke();
  c.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(96 + (i * 67) % 450, 286 + ((i * 41 + t * 18) % 140), 3 + (i % 3), 0, 7); c.fill(); }
  drawFish(c, 316, 358, 272, sp, false, t * 1.4, f.shiny, false);
  const stats = [
    ["Weight", f.kg.toFixed(1) + " kg"], ["Market value", f.value + " coins"],
    ["Caught total", String(st.caughtTotal)], ["Species logged", speciesLogged(st) + " / 36"],
  ];
  stats.forEach(([k, v], i) => {
    const x = 66 + (i % 2) * 256, y = 478 + Math.floor(i / 2) * 56;
    rr(c, x, y, 244, 48, 10); c.fillStyle = "#eaf6fb"; c.fill();
    c.strokeStyle = "#9fc5d8"; c.lineWidth = 2; c.stroke();
    txt(c, k, x + 16, y + 24, 17, "#5d7a8c", "left", 800);
    txt(c, v, x + 228, y + 24, 21, "#123c4d", "right", 900);
  });
  drawButton(c, G, 66, 592, 240, 44, "KEEP FISHING  [Enter]", "toPier", "#7fb069", "#ffffff", 19);
  drawButton(c, G, 326, 592, 240, 44, "MARKET / SHOP  [M]", "toMarket", "#ffd166", "#123c4d", 19);
  drawLogbookGrid(c, G, 624, 128, 620, t);
  panel(c, 624, 592, 620, 56, "rgba(13,47,63,0.94)", "#ffd166");
  txt(c, HARBOUR_MASTER + ": “" + (f.shiny ? "A shiny one! The ledger sings tonight." : f.kg > 6 ? "Heavy! Festival judges will stare." : "Into the creel, Wren. Sell at dusk.") + "”",
    934, 620, 19, "#ffffff", "center", 800);
}
function baitCell(c, G, x, y, w, h, i) {
  const st = G.state, b = BAITS[i], owned = st.baitCounts[i], sel = i === st.baitIdx;
  rr(c, x, y, w, h, 10);
  c.fillStyle = sel ? "#fff3c4" : "#ffffff"; c.fill();
  c.lineWidth = sel ? 4 : 2; c.strokeStyle = sel ? "#e07a00" : "#9fc5d8"; c.stroke();
  c.fillStyle = b.col; c.beginPath(); c.arc(x + 22, y + 24, 13, 0, 7); c.fill();
  c.strokeStyle = "#0d2f3f"; c.lineWidth = 2; c.stroke();
  txt(c, b.name, x + 40, y + 20, 15, "#123c4d", "left", 900);
  txt(c, b.price + "c / pack of 5", x + 42, y + 42, 14, "#7f5539", "left", 800);
  txt(c, "x" + owned + (b.fav >= 0 ? " · loves " + WATERS[b.fav].short : " · anywhere"), x + 10, y + 62, 12, "#5d7a8c", "left", 700);
  if (sel) txt(c, "EQUIPPED", x + w - 8, y + 62, 11, "#e07a00", "right", 900);
  G.buttons.push({ x, y, w, h, action: "bait:" + i });
}
function rodRow(c, G, x, y, w, h, i) {
  const st = G.state, r = RODS[i], owned = st.rodsOwned[i], sel = i === st.rodIdx;
  rr(c, x, y, w, h, 9);
  c.fillStyle = sel ? "#fff3c4" : owned ? "#eaf6fb" : "#ffffff"; c.fill();
  c.lineWidth = sel ? 4 : 2; c.strokeStyle = sel ? "#e07a00" : "#9fc5d8"; c.stroke();
  c.strokeStyle = r.col; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.moveTo(x + 12, y + h - 10); c.quadraticCurveTo(x + 52, y + 6, x + 92, y + 12); c.stroke(); c.lineCap = "butt";
  txt(c, (i + 1) + ". " + r.name, x + 100, y + h / 2, 15, "#123c4d", "left", 900);
  const label = sel ? "EQUIPPED" : owned ? "OWNED" : r.price + "c";
  txt(c, label, x + w - 10, y + h / 2, 15, sel ? "#e07a00" : owned ? "#2f6b3c" : "#7f5539", "right", 900);
  G.buttons.push({ x, y, w, h, action: "rod:" + i });
}
export function drawMarketPanel(c, G, t) {
  const st = G.state;
  c.fillStyle = "rgba(20,26,54,0.38)"; c.fillRect(0, 100, W, H - 100);
  panel(c, 12, 108, 1256, 548, "rgba(255,248,232,0.99)", "#8a5a33");
  txt(c, "DUSK MARKET — Day " + st.day + " of 7", 32, 134, 27, "#5d3a1a", "left", 900);
  txt(c, "Coins " + st.coins + " · Creel " + st.creel.length + " fish (" + st.creel.reduce((a, f) => a + f.value, 0) + "c) · Species " + speciesLogged(st) + "/36",
    1248, 134, 19, "#123c4d", "right", 900);
  // bait wall: all 12
  txt(c, "BAIT WALL — 12 BAITS (click: equip / buy pack)", 32, 166, 19, "#e07a00", "left", 900);
  BAITS.forEach((b, i) => {
    const x = 24 + (i % 3) * 146, y = 180 + Math.floor(i / 3) * 80;
    baitCell(c, G, x, y, 140, 74, i);
  });
  // upgrades under bait wall
  txt(c, "UPGRADES", 32, 516, 18, "#e07a00", "left", 900);
  UPGRADES.forEach((u, i) => {
    const lvl = st.upgrades[u.id], cost = u.base * (lvl + 1), x = 24 + i * 146;
    rr(c, x, 530, 140, 62, 10); c.fillStyle = "#eaf6fb"; c.fill();
    c.strokeStyle = "#457b9d"; c.lineWidth = 2; c.stroke();
    txt(c, u.name + " Lv" + lvl, x + 70, 548, 15, "#123c4d", "center", 900);
    txt(c, lvl >= u.max ? "MAX" : "upgrade " + cost + "c", x + 70, 572, 15, "#7f5539", "center", 800);
    G.buttons.push({ x, y: 530, w: 140, h: 62, action: "upgrade:" + u.id });
  });
  // rod rack: all 9
  txt(c, "ROD RACK — 9 RODS (click: buy / equip)", 482, 166, 19, "#e07a00", "left", 900);
  RODS.forEach((r, i) => rodRow(c, G, 476, 180 + i * 46, 372, 41, i));
  // price board
  const px = 864, pw = 388;
  panel(c, px, 152, pw, 158, "#123c4d", "#ffd166");
  txt(c, "TODAY'S PRICE BOARD (coins / kg)", px + pw / 2, 174, 18, "#ffd166", "center", 900);
  const board = [...SPECIES].sort((a, b) => b.price - a.price).slice(0, 5);
  board.forEach((sp, i) => {
    const y = 202 + i * 21, swing = 0.85 + ((st.day * 37 + SPECIES.indexOf(sp) * 13) % 40) / 100;
    drawFish(c, px + 50, y, 44, sp, false, t + i, false, false);
    txt(c, sp.name, px + 92, y, 16, "#ffffff", "left", 800);
    txt(c, Math.round(sp.price * swing) + "c", px + pw - 16, y, 17, "#ffe66d", "right", 900);
  });
  // orders
  panel(c, px, 320, pw, 150, "#ffffff", "#9fc5d8");
  txt(c, "DAILY ORDERS — click to deliver from creel", px + pw / 2, 340, 17, "#123c4d", "center", 900);
  st.orders.forEach((o, i) => {
    const y = 356 + i * 38, sp = SPECIES[o.speciesIdx];
    rr(c, px + 10, y, pw - 20, 34, 8);
    c.fillStyle = o.done ? "#d8f3dc" : "#fff8e6"; c.fill();
    c.strokeStyle = "#c9a227"; c.lineWidth = 2; c.stroke();
    drawFish(c, px + 40, y + 17, 42, sp, false, t + i, false, false);
    txt(c, o.giver + ": " + o.count + "x " + sp.name, px + 78, y + 17, 15, "#123c4d", "left", 800);
    txt(c, o.done ? "DONE ✓" : o.reward + "c", px + pw - 18, y + 17, 16, o.done ? "#2f6b3c" : "#e07a00", "right", 900);
    G.buttons.push({ x: px + 10, y, w: pw - 20, h: 34, action: "order:" + i });
  });
  // ledger + quests
  panel(c, px, 480, pw, 112, "#ffffff", "#9fc5d8");
  txt(c, "DAY LEDGER + SEASON QUESTS", px + pw / 2, 498, 17, "#123c4d", "center", 900);
  const ledgerText = st.ledger.length
    ? st.ledger.slice(-3).map((l) => "D" + l.day + ": " + l.fish + " fish " + l.coins + "c").join("  ·  ")
    : "No sales yet — sell the creel!";
  txt(c, ledgerText, px + pw / 2, 522, 15, "#5d3a1a", "center", 800);
  const open = QUESTS.filter((q) => !st.questsDone[q.id]).slice(0, 2);
  open.forEach((q, i) => {
    txt(c, "Quest: " + q.text + " (" + Math.min(questProgress(st, q), q.target) + "/" + q.target + ") → " + q.reward + "c",
      px + pw / 2, 546 + i * 22, 15, "#2f6b3c", "center", 800);
  });
  if (st.day === 7) txt(c, "★ FESTIVAL WEIGH-IN: heaviest " + st.heaviest.toFixed(1) + " kg ★", px + pw / 2, 580, 16, "#e07a00", "center", 900);
  // bottom actions
  drawButton(c, G, 476, 600, 176, 44, "SELL CREEL  [S]", "sellAll", "#7fb069", "#ffffff", 18);
  drawButton(c, G, 664, 600, 184, 44, st.day >= 7 ? "FESTIVAL!  [N]" : "NEXT DAY  [N]", "nextDay", "#4361ee", "#ffffff", 18);
  drawButton(c, G, 864, 600, 388, 44, "BACK TO THE PIER  [Enter]", "toPier", "#ffd166", "#123c4d", 19);
}
export function drawHelpPanel(c, G) {
  c.fillStyle = "rgba(8,38,54,0.62)"; c.fillRect(0, 0, W, H);
  panel(c, 240, 96, 800, 528, "rgba(255,251,235,0.99)", "#e07a00");
  txt(c, "TIDELEDGER — HOW TO FISH", 640, 140, 36, "#5d3a1a", "center", 900);
  const lines = [
    "You are Wren Halloway. Seven days, one harbour, a festival weigh-in.",
    "",
    "1  Pick a water (keys 1-5 or click the strip). Weather + tide shift the fish.",
    "2  HOLD mouse / SPACE to charge the cast, RELEASE to throw. Farther = bigger fish.",
    "3  Watch the bobber. Nibbles tease; on BITE! click / SPACE fast to hook.",
    "4  FIGHT: hold to reel, release when tension screams or it surges. Snap = gone.",
    "5  Sell the creel, fill orders, buy 12 baits + 9 rods at the dusk market [M].",
    "6  Log all 36 species, chase shiny fish, win Day 7 with your heaviest catch.",
    "",
    "Keys: 1-5 waters · B bait · L logbook · M market · S sell · N next day · H help",
    "Progress saves in this browser. Sound on first click; [0] mutes.",
  ];
  lines.forEach((s, i) => txt(c, s, 640, 196 + i * 34, 20, "#123c4d", "center", i === 0 ? 900 : 700));
  drawButton(c, G, 490, 548, 300, 48, "START FISHING", "closeHelp", "#7fb069", "#ffffff", 22);
}
export function drawFestivalPanel(c, G, t) {
  const st = G.state;
  c.fillStyle = "rgba(20,26,54,0.55)"; c.fillRect(0, 100, W, H - 100);
  panel(c, 290, 140, 700, 470, "rgba(255,251,235,0.99)", "#ffb703");
  txt(c, "★ FESTIVAL WEIGH-IN ★", 640, 192, 42, "#e07a00", "center", 900);
  txt(c, HARBOUR_MASTER + " lifts your heaviest catch onto the harbour scales…", 640, 238, 20, "#5d3a1a", "center", 800);
  const bestIdx = Object.keys(st.logbook).sort((a, b) => st.logbook[b].bestKg - st.logbook[a].bestKg)[0];
  if (bestIdx !== undefined) drawFish(c, 640, 340, 360, SPECIES[bestIdx], false, t * 1.3, !!st.logbook[bestIdx].shiny, false);
  txt(c, "Heaviest: " + st.heaviest.toFixed(1) + " kg · Caught " + st.caughtTotal + " · Species " + speciesLogged(st) + "/36", 640, 452, 24, "#123c4d", "center", 900);
  txt(c, "Season earnings " + st.earned + " coins · Final purse " + st.coins + " coins", 640, 488, 21, "#2f6b3c", "center", 900);
  txt(c, st.heaviest >= 10 ? "CHAMPION OF THE HARBOUR!" : st.heaviest >= 6 ? "A podium fish — the crowd roars!" : "The gulls applaud politely. Fish on!", 640, 526, 24, "#e07a00", "center", 900);
  drawButton(c, G, 440, 552, 400, 46, "NEW 7-DAY SEASON", "newSeason", "#7fb069", "#ffffff", 21);
}
