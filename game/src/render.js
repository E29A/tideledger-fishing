// Tideledger rendering: harbour scene, fish shapes, HUD, waters strip, fight view.
import { WATERS, SPECIES, BAITS, RODS, WEATHERS, TIDES, TIMES, RARITY, RARITY_COL, FISHER, HARBOUR_MASTER } from "./data.js";
import { speciesLogged } from "./state.js";

export const W = 1280, H = 720;
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function panel(c, x, y, w, h, fill, stroke) {
  rr(c, x, y, w, h, 14); c.fillStyle = fill; c.fill();
  c.lineWidth = 3; c.strokeStyle = stroke || "#123c4d"; c.stroke();
}
export function txt(c, s, x, y, size, col, align, weight) {
  c.font = (weight || 800) + " " + size + "px 'Trebuchet MS', Verdana, sans-serif";
  c.textAlign = align || "left"; c.textBaseline = "middle";
  c.fillStyle = col || "#123c4d"; c.fillText(s, x, y);
}
export function outlined(c, s, x, y, size, col, align) {
  c.font = "900 " + size + "px 'Trebuchet MS', Verdana, sans-serif";
  c.textAlign = align || "center"; c.textBaseline = "middle";
  c.lineWidth = Math.max(4, size / 6); c.strokeStyle = "#0d2f3f"; c.strokeText(s, x, y);
  c.fillStyle = col; c.fillText(s, x, y);
}
const PALETTES = [
  { sky: ["#ffb36b", "#ffe9c9"], sea: ["#1b8fb5", "#0d5d80"], sun: "#fff3b0", sunY: 150, dark: 0 },
  { sky: ["#4fc3f7", "#dff7ff"], sea: ["#1593b8", "#0a5c7d"], sun: "#fff9c4", sunY: 92, dark: 0 },
  { sky: ["#ff8c69", "#ffd9a0"], sea: ["#146c8c", "#083f5c"], sun: "#ffdf8e", sunY: 238, dark: 0.12 },
  { sky: ["#14264f", "#2b4a7a"], sea: ["#0d3d63", "#06263f"], sun: "#f4f6ff", sunY: 96, dark: 0.35 },
];
export function paletteFor(state) {
  if (state.waterIdx === 4) return PALETTES[3];
  return PALETTES[state.timeIdx];
}
export function drawFish(c, x, y, size, sp, flip, t, shiny, silhouette) {
  const body = silhouette ? "#0a2e42" : (shiny ? "#ffd60a" : sp.body);
  const belly = silhouette ? "#0a2e42" : (shiny ? "#fff3b0" : sp.belly);
  const fin = silhouette ? "#0a2e42" : sp.fin;
  c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, 1);
  const wig = Math.sin(t * 6 + x * 0.01) * size * 0.06;
  const L = size, Hh = size * (sp.shape === "round" ? 0.62 : sp.shape === "eel" ? 0.30 : sp.shape === "ray" ? 0.34 : 0.46);
  // tail
  c.fillStyle = fin; c.beginPath();
  c.moveTo(-L * 0.42, 0);
  c.lineTo(-L * 0.66, -Hh * 0.50 + wig); c.lineTo(-L * 0.58, wig * 0.4); c.lineTo(-L * 0.66, Hh * 0.50 + wig);
  c.closePath(); c.fill();
  // body
  const grad = c.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
  grad.addColorStop(0, body); grad.addColorStop(0.72, body); grad.addColorStop(1, belly);
  c.fillStyle = grad; c.beginPath();
  if (sp.shape === "ray") {
    c.moveTo(-L * 0.55, 0); c.quadraticCurveTo(0, -Hh * 1.15, L * 0.55, 0);
    c.quadraticCurveTo(0, Hh * 0.9, -L * 0.55, 0);
  } else if (sp.shape === "eel") {
    c.moveTo(-L * 0.55, wig); c.quadraticCurveTo(-L * 0.1, -Hh * 0.9, L * 0.35, -Hh * 0.2);
    c.quadraticCurveTo(L * 0.58, 0, L * 0.35, Hh * 0.35); c.quadraticCurveTo(-L * 0.1, Hh * 0.8, -L * 0.55, wig);
  } else {
    c.moveTo(-L * 0.5, 0);
    c.quadraticCurveTo(-L * 0.1, -Hh * 0.72, L * 0.34, -Hh * 0.34);
    c.quadraticCurveTo(L * 0.58, 0, L * 0.34, Hh * 0.34);
    c.quadraticCurveTo(-L * 0.1, Hh * 0.72, -L * 0.5, 0);
  }
  c.fill(); c.lineWidth = Math.max(2, size * 0.018); c.strokeStyle = "rgba(10,45,65,0.55)"; c.stroke();
  // dorsal fin
  c.fillStyle = fin; c.beginPath();
  c.moveTo(-L * 0.10, -Hh * 0.40); c.lineTo(L * 0.06, -Hh * 0.74); c.lineTo(L * 0.20, -Hh * 0.34); c.closePath(); c.fill();
  if (sp.shape === "shark") { c.beginPath(); c.moveTo(L * 0.42, -Hh * 0.18); c.lineTo(L * 0.62, 0); c.lineTo(L * 0.42, Hh * 0.18); c.closePath(); c.fillStyle = belly; c.fill(); }
  // patterns
  if (!silhouette) {
    c.save(); c.clip();
    if (sp.pattern === "bars") { c.fillStyle = "rgba(255,255,255,0.5)"; for (let i = 0; i < 4; i++) c.fillRect(-L * 0.3 + i * L * 0.19, -Hh * 0.7, L * 0.07, Hh * 1.4); }
    if (sp.pattern === "spots") { c.fillStyle = "rgba(255,255,255,0.55)"; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-L * 0.35 + (i % 5) * L * 0.17, -Hh * 0.3 + Math.floor(i / 5) * Hh * 0.45, size * 0.045, 0, 7); c.fill(); } }
    if (sp.pattern === "scales") { c.strokeStyle = "rgba(255,255,255,0.45)"; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-L * 0.3 + i * L * 0.16, 0, Hh * 0.42, -1.1, 1.1); c.stroke(); } }
    if (sp.pattern === "shine") { c.fillStyle = "rgba(255,255,255,0.65)"; c.fillRect(-L * 0.45, -Hh * 0.08, L * 0.9, Hh * 0.13); }
    if (sp.pattern === "glow") { c.fillStyle = "#fff9c4"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-L * 0.32 + i * L * 0.17, Hh * 0.18, size * 0.05, 0, 7); c.fill(); } }
    c.restore();
  }
  // pectoral fin + eye + mouth
  c.fillStyle = fin; c.beginPath(); c.ellipse(L * 0.06, Hh * 0.20, L * 0.09, Hh * 0.07, 0.7, 0, 7); c.fill();
  if (!silhouette) {
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(L * 0.36, -Hh * 0.14, size * 0.052, 0, 7); c.fill();
    c.fillStyle = "#10222e"; c.beginPath(); c.arc(L * 0.38, -Hh * 0.14, size * 0.028, 0, 7); c.fill();
    c.strokeStyle = "rgba(16,34,46,0.7)"; c.lineWidth = Math.max(2, size * 0.016);
    c.beginPath(); c.arc(L * 0.47, Hh * 0.1, size * 0.07, 0.4, 2.2); c.stroke();
  }
  c.restore();
  if (shiny && !silhouette) {
    c.fillStyle = "#fff59d";
    for (let i = 0; i < 6; i++) {
      const sx = x + Math.cos(t * 3 + i * 1.7) * size * 0.55, sy = y + Math.sin(t * 4 + i * 2.3) * size * 0.3;
      c.beginPath(); c.moveTo(sx, sy - 9); c.lineTo(sx + 3, sy); c.lineTo(sx, sy + 9); c.lineTo(sx - 3, sy); c.closePath(); c.fill();
    }
  }
}
function drawHarbourBackdrop(c, G, t, pal) {
  const st = G.state;
  // distant headland + lighthouse + boats
  c.fillStyle = "rgba(23,74,96,0.75)";
  c.beginPath(); c.moveTo(760, 318); c.quadraticCurveTo(980, 238, 1280, 300); c.lineTo(1280, 330); c.lineTo(760, 330); c.closePath(); c.fill();
  c.fillStyle = "#f4f1de"; c.fillRect(1136, 196, 30, 104);
  c.fillStyle = "#e63946"; c.fillRect(1136, 222, 30, 18); c.fillRect(1136, 258, 30, 18);
  c.fillStyle = "#123c4d"; c.beginPath(); c.moveTo(1130, 198); c.lineTo(1151, 172); c.lineTo(1172, 198); c.closePath(); c.fill();
  c.fillStyle = "#ffe66d"; c.beginPath(); c.arc(1151, 190, 7, 0, 7); c.fill();
  if (pal.dark > 0.2) { c.fillStyle = "rgba(255,230,130,0.20)"; c.beginPath(); c.moveTo(1151, 190); c.lineTo(880, 300); c.lineTo(900, 340); c.closePath(); c.fill(); }
  for (const [bx, by, col, s] of [[820, 322, "#e76f51", 1], [1010, 330, "#2a9d8f", 0.8], [660, 334, "#f4a261", 0.65]]) {
    const bob = Math.sin(t * 1.4 + bx) * 3;
    c.fillStyle = col; c.beginPath(); c.moveTo(bx - 42 * s, by + bob); c.lineTo(bx + 42 * s, by + bob);
    c.lineTo(bx + 28 * s, by + 16 * s + bob); c.lineTo(bx - 28 * s, by + 16 * s + bob); c.closePath(); c.fill();
    c.strokeStyle = "#5d4037"; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by + bob); c.lineTo(bx, by - 52 * s + bob); c.stroke();
    c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(bx + 3, by - 50 * s + bob); c.lineTo(bx + 3, by - 4 + bob); c.lineTo(bx + 34 * s, by - 4 + bob); c.closePath(); c.fill();
  }
  // harbour houses left background
  const houseCols = ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#f78c6b"];
  for (let i = 0; i < 5; i++) {
    const hx = 18 + i * 74, hh = 62 + (i % 3) * 16;
    c.fillStyle = houseCols[i]; c.fillRect(hx, 330 - hh, 62, hh);
    c.fillStyle = "#7f5539"; c.beginPath(); c.moveTo(hx - 5, 330 - hh); c.lineTo(hx + 31, 330 - hh - 26); c.lineTo(hx + 67, 330 - hh); c.closePath(); c.fill();
    c.fillStyle = pal.dark > 0.2 ? "#ffe66d" : "#dff7ff";
    c.fillRect(hx + 10, 330 - hh + 16, 14, 16); c.fillRect(hx + 36, 330 - hh + 16, 14, 16);
  }
  if (st.weatherIdx === 2) {
    c.strokeStyle = "rgba(220,240,255,0.55)"; c.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      const rx = (i * 173 + t * 420) % 1320 - 20, ry = (i * 97 + t * 560) % 720;
      c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 7, ry + 18); c.stroke();
    }
  }
  if (st.weatherIdx === 4) { c.fillStyle = "rgba(240,248,250,0.28)"; c.fillRect(0, 180, W, 190); }
}
function drawWaterLife(c, G, t) {
  const st = G.state;
  // underwater silhouettes of this water's species
  const pool = SPECIES.filter((sp) => sp.water === st.waterIdx);
  pool.forEach((sp, i) => {
    const fx = 470 + ((i * 211 + t * (14 + i * 3)) % 820);
    const fy = 500 + (i % 4) * 46 + Math.sin(t * 1.6 + i * 2) * 9;
    c.globalAlpha = 0.34;
    drawFish(c, fx, fy, 74 + (i % 3) * 22, sp, false, t + i, false, true);
    c.globalAlpha = 1;
  });
  // habitat dressing per water
  if (st.waterIdx === 1) {
    c.strokeStyle = "#2f6b3c"; c.lineWidth = 6;
    for (let i = 0; i < 14; i++) { const x = 430 + i * 62; c.beginPath(); c.moveTo(x, 720); c.quadraticCurveTo(x + Math.sin(t + i) * 10, 610, x + 16, 540 + (i % 3) * 26); c.stroke(); }
  } else if (st.waterIdx === 2) {
    const cols = ["#ff5d8f", "#ff8c42", "#9d4edd", "#06d6a0"];
    for (let i = 0; i < 16; i++) {
      const x = 440 + i * 54, h = 34 + (i % 4) * 16;
      c.strokeStyle = cols[i % 4]; c.lineWidth = 9; c.lineCap = "round";
      c.beginPath(); c.moveTo(x, 720); c.lineTo(x + Math.sin(i * 3) * 14, 720 - h); c.stroke();
      c.beginPath(); c.moveTo(x, 720 - h * 0.55); c.lineTo(x + 20, 720 - h * 0.85); c.stroke();
    }
    c.lineCap = "butt";
  } else if (st.waterIdx === 3) {
    c.fillStyle = "rgba(140,220,255,0.5)";
    for (let i = 0; i < 26; i++) { const x = 440 + (i * 131) % 800, y = 430 + ((i * 83 + t * 26) % 270); c.beginPath(); c.arc(x, y, 3 + (i % 3), 0, 7); c.fill(); }
  } else if (st.waterIdx === 4) {
    for (const lx of [520, 780, 1040]) {
      c.fillStyle = "rgba(255,214,100,0.20)"; c.beginPath(); c.ellipse(lx, 470, 120, 44, 0, 0, 7); c.fill();
    }
  }
}
export function drawPierScene(c, G, t) {
  const st = G.state, pal = paletteFor(st);
  const sky = c.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, pal.sky[0]); sky.addColorStop(1, pal.sky[1]);
  c.fillStyle = sky; c.fillRect(0, 0, W, 372);
  // sun / moon + clouds + gulls
  c.fillStyle = pal.sun; c.beginPath(); c.arc(1090, pal.sunY, pal.dark > 0.2 ? 34 : 46, 0, 7); c.fill();
  if (pal.dark > 0.2) { c.fillStyle = pal.sky[0]; c.beginPath(); c.arc(1112, pal.sunY - 10, 30, 0, 7); c.fill();
    c.fillStyle = "#ffffff"; for (let i = 0; i < 40; i++) { c.globalAlpha = 0.5 + (i % 5) * 0.1; c.fillRect((i * 197) % 1280, 30 + (i * 53) % 190, 3, 3); } c.globalAlpha = 1; }
  c.fillStyle = "rgba(255,255,255,0.88)";
  for (const [cx, cy, s] of [[250, 108, 1], [560, 78, 0.8], [880, 128, 1.15]]) {
    const x = cx + Math.sin(t * 0.12 + cx) * 16;
    c.beginPath(); c.ellipse(x, cy, 66 * s, 24 * s, 0, 0, 7); c.ellipse(x + 44 * s, cy + 6, 48 * s, 19 * s, 0, 0, 7);
    c.ellipse(x - 46 * s, cy + 8, 42 * s, 17 * s, 0, 0, 7); c.fill();
  }
  c.strokeStyle = "rgba(18,60,77,0.75)"; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const gx = 420 + i * 130 + Math.sin(t * 0.7 + i) * 22, gy = 120 + (i % 3) * 34 + Math.cos(t * 1.3 + i) * 6;
    const flap = Math.sin(t * 7 + i * 2) * 7;
    c.beginPath(); c.moveTo(gx - 16, gy + flap); c.quadraticCurveTo(gx - 5, gy - 6, gx, gy);
    c.quadraticCurveTo(gx + 5, gy - 6, gx + 16, gy + flap); c.stroke();
  }
  drawHarbourBackdrop(c, G, t, pal);
  // sea
  const sea = c.createLinearGradient(0, 330, 0, H);
  sea.addColorStop(0, pal.sea[0]); sea.addColorStop(1, pal.sea[1]);
  c.fillStyle = sea; c.fillRect(0, 330, W, H - 330);
  c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(0, 330, W, 5);
  // sun glitter path
  c.fillStyle = "rgba(255,240,170,0.30)";
  for (let i = 0; i < 22; i++) {
    const gy = 348 + i * 16, gw = 26 + i * 7 + Math.sin(t * 3 + i) * 12;
    c.fillRect(1090 - gw / 2 + Math.sin(t * 2 + i * 1.7) * 14, gy, gw, 5);
  }
  // wave strokes
  c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const wx = 400 + ((i * 167 + t * 36) % 900), wy = 368 + (i % 9) * 38;
    c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 22, wy - 7, wx + 46, wy); c.stroke();
  }
  drawWaterLife(c, G, t);
  drawPierAndFisher(c, G, t);
  drawLineAndBobber(c, G, t);
}
function drawPierAndFisher(c, G, t) {
  const st = G.state;
  // pier deck + posts
  c.fillStyle = "#8a5a33"; c.fillRect(0, 372, 452, 26);
  c.fillStyle = "#a9713f";
  for (let i = 0; i < 9; i++) c.fillRect(6 + i * 50, 372, 44, 26);
  c.strokeStyle = "#5d3a1a"; c.lineWidth = 2;
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(50 + i * 50, 372); c.lineTo(50 + i * 50, 398); c.stroke(); }
  c.fillStyle = "#6d4525";
  for (const px of [36, 176, 316, 420]) c.fillRect(px, 398, 22, 190);
  // crates, barrel, lantern, bucket of fish
  c.fillStyle = "#c98f4e"; c.fillRect(28, 318, 58, 54); c.fillRect(92, 334, 48, 38);
  c.strokeStyle = "#7f5539"; c.lineWidth = 3; c.strokeRect(28, 318, 58, 54); c.strokeRect(92, 334, 48, 38);
  c.beginPath(); c.moveTo(28, 318); c.lineTo(86, 372); c.moveTo(86, 318); c.lineTo(28, 372); c.stroke();
  c.fillStyle = "#9c6644"; c.beginPath(); c.ellipse(168, 344, 24, 30, 0, 0, 7); c.fill();
  c.strokeStyle = "#5d4037"; c.beginPath(); c.ellipse(168, 330, 24, 8, 0, 0, 7); c.stroke();
  c.fillStyle = "#457b9d"; c.beginPath(); c.moveTo(382, 372); c.lineTo(392, 330); c.lineTo(434, 330); c.lineTo(444, 372); c.closePath(); c.fill();
  if (st.creel.length) drawFish(c, 413, 324, 52, SPECIES[st.creel[st.creel.length - 1].speciesIdx], false, t, false, false);
  txt(c, "creel " + st.creel.length, 413, 358, 15, "#ffffff", "center");
  // harbour-master Bram watching
  drawPerson(c, 238, 372, "#7f5539", "#e8b88a", "#4361ee", t, true);
  panel(c, 104, 206, 392, 30, "rgba(255,251,235,0.94)", "#8a5a33"); txt(c, HARBOUR_MASTER + "  ·  " + FISHER + " (you)", 300, 222, 16, "#123c4d", "center");
  // fisher Wren with rod
  const fx = 330, fy = 372;
  drawPerson(c, fx, fy, "#e63946", "#f2c29b", "#1d7a8c", t, false);
  
  const rod = RODS[st.rodIdx];
  const ang = G.rodAngle;
  const tipX = fx + 26 + Math.cos(ang) * 196, tipY = fy - 96 + Math.sin(ang) * 196;
  G.rodTip = { x: tipX, y: tipY };
  c.strokeStyle = rod.col; c.lineWidth = 6; c.lineCap = "round";
  c.beginPath(); c.moveTo(fx + 8, fy - 72);
  c.quadraticCurveTo(fx + 26 + Math.cos(ang) * 110, fy - 96 + Math.sin(ang) * 110 - G.rodBend * 26, tipX, tipY + G.rodBend * 34);
  c.stroke(); c.lineCap = "butt";
  c.fillStyle = "#ffd166"; c.beginPath(); c.arc(fx + 30, fy - 82, 11, 0, 7); c.fill();
  c.strokeStyle = "#123c4d"; c.lineWidth = 2; c.stroke();
}
function drawPerson(c, x, groundY, shirt, skin, pants, t, beard) {
  const bob = Math.sin(t * 2 + x) * 1.6;
  c.fillStyle = pants; c.fillRect(x - 15, groundY - 52, 13, 52); c.fillRect(x + 3, groundY - 52, 13, 52);
  c.fillStyle = "#333333"; c.fillRect(x - 17, groundY - 6, 17, 7); c.fillRect(x + 2, groundY - 6, 17, 7);
  c.fillStyle = shirt; rr(c, x - 21, groundY - 104 + bob, 42, 56, 10); c.fill();
  c.strokeStyle = shirt; c.lineWidth = 11; c.lineCap = "round";
  c.beginPath(); c.moveTo(x + 16, groundY - 92 + bob); c.lineTo(x + 34, groundY - 66 + bob); c.stroke();
  c.beginPath(); c.moveTo(x - 16, groundY - 92 + bob); c.lineTo(x - 28, groundY - 60 + bob); c.stroke();
  c.lineCap = "butt";
  c.fillStyle = skin; c.beginPath(); c.arc(x, groundY - 122 + bob, 19, 0, 7); c.fill();
  c.fillStyle = beard ? "#e8e4f0" : "#5d3a1a";
  c.beginPath(); c.arc(x, groundY - 130 + bob, 19, Math.PI, 0); c.fill();
  if (beard) { c.beginPath(); c.ellipse(x + 4, groundY - 104 + bob, 13, 17, 0, 0, 7); c.fill(); }
  else { c.fillStyle = "#ffd166"; c.fillRect(x - 24, groundY - 140 + bob, 48, 9); c.fillRect(x - 14, groundY - 154 + bob, 28, 15); }
  c.fillStyle = "#10222e"; c.beginPath(); c.arc(x + 8, groundY - 122 + bob, 2.6, 0, 7); c.fill();
}
export function drawCastArc(c, G, t) { drawLineAndBobber(c, G, t); }
function drawLineAndBobber(c, G, t) {
  const tip = G.rodTip || { x: 520, y: 300 };
  if (G.phase === "aim" || G.phase === "charge") {
    // cast arc preview dots toward the mouse aim point
    const power = G.phase === "charge" ? G.power : 0.45;
    const tx = 520 + power * 640, ty = 398;
    c.fillStyle = "#0d2f3f";
    for (let i = 1; i <= 14; i++) {
      const k = i / 14;
      const px = tip.x + (tx - tip.x) * k;
      const py = tip.y + (398 - tip.y) * k - Math.sin(k * Math.PI) * (58 + power * 62);
      c.beginPath(); c.arc(px, py, 7.5 - k * 2.5, 0, 7); c.fill(); c.fillStyle = "#ffe66d"; c.beginPath(); c.arc(px, py, 4.4 - k * 1.4, 0, 7); c.fill(); c.fillStyle = "#0d2f3f";
    }
    c.strokeStyle = "#ffffff"; c.lineWidth = 3;
    c.beginPath(); c.ellipse(tx, 402, 30 + Math.sin(t * 4) * 5, 9, 0, 0, 7); c.stroke();
    txt(c, "landing zone", tx, 432, 16, "#ffffff", "center");
    if (G.phase === "charge") {
      panel(c, 470, 596, 340, 44, "rgba(13,47,63,0.88)", "#ffd166");
      txt(c, "CAST POWER", 640, 610, 16, "#ffd166", "center");
      c.fillStyle = "#234"; rr(c, 490, 622, 300, 12, 6); c.fill();
      const gcol = G.power > 0.82 ? "#e63946" : G.power > 0.55 ? "#ffb703" : "#7fb069";
      c.fillStyle = gcol; rr(c, 490, 622, 300 * G.power, 12, 6); c.fill();
    }
    return;
  }
  const bx = G.bobber.x, by = G.bobber.y + Math.sin(t * 2.6) * 4 + (G.phase === "bite" ? Math.sin(t * 26) * 7 : 0);
  c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) + 66, bx, by); c.stroke();
  // splash rings
  c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const r = 18 + ((t * 26 + i * 16) % 48);
    c.globalAlpha = 1 - r / 70;
    c.beginPath(); c.ellipse(bx, by + 8, r, r * 0.3, 0, 0, 7); c.stroke();
  }
  c.globalAlpha = 1;
  // bobber
  c.fillStyle = "#e63946"; c.beginPath(); c.arc(bx, by, 13, Math.PI, 0); c.fill();
  c.fillStyle = "#ffffff"; c.beginPath(); c.arc(bx, by, 13, 0, Math.PI); c.fill();
  c.strokeStyle = "#123c4d"; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, 13, 0, 7); c.stroke();
  c.fillStyle = "#ffd166"; c.fillRect(bx - 2, by - 26, 4, 15);
  if (G.phase === "nibble") outlined(c, "… nibble …", bx, by - 58, 26, "#ffffff");
  if (G.phase === "bite") {
    outlined(c, "BITE!  CLICK / SPACE — HOOK IT!", bx, by - 74, 40, "#ffe66d");
    c.fillStyle = "#e63946"; c.beginPath(); c.arc(bx + 108, by - 118, 24, 0, 7); c.fill();
    txt(c, "!", bx + 108, by - 117, 34, "#ffffff", "center", 900);
  }
}
export function drawFightScene(c, G, t) {
  const st = G.state, f = G.fight, sp = SPECIES[f.speciesIdx];
  const grad = c.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#2a9dC8"); grad.addColorStop(0.25, "#14779e"); grad.addColorStop(1, "#06324e");
  c.fillStyle = grad; c.fillRect(0, 0, W, H);
  // light rays + bubbles + seaweed + rocks
  c.fillStyle = "rgba(255,255,220,0.13)";
  for (let i = 0; i < 6; i++) {
    c.beginPath(); c.moveTo(120 + i * 200, 120); c.lineTo(210 + i * 200, 120); c.lineTo(330 + i * 200, 720); c.lineTo(170 + i * 200, 720); c.closePath(); c.fill();
  }
  c.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 34; i++) {
    const bx = (i * 149) % 1280, by = 720 - ((i * 97 + t * (22 + i % 5 * 7)) % 560);
    c.beginPath(); c.arc(bx, by, 3 + (i % 4) * 1.6, 0, 7); c.fill();
  }
  c.strokeStyle = "#1e7a5a"; c.lineWidth = 9; c.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const x = 40 + i * 112;
    c.beginPath(); c.moveTo(x, 720); c.quadraticCurveTo(x + Math.sin(t * 1.4 + i) * 22, 620, x + Math.sin(t + i * 2) * 30, 528 + (i % 3) * 34); c.stroke();
  }
  c.lineCap = "butt";
  c.fillStyle = "#31556b";
  for (const [rx, rw] of [[60, 220], [520, 300], [980, 260]]) {
    c.beginPath(); c.ellipse(rx + rw / 2, 726, rw / 2, 62, 0, Math.PI, 0); c.fill();
  }
  // surface strip with pier + fisher silhouette
  c.fillStyle = "#8fd8f2"; c.fillRect(0, 104, W, 26);
  c.fillStyle = "rgba(255,255,255,0.8)"; c.fillRect(0, 126, W, 5);
  c.fillStyle = "#8a5a33"; c.fillRect(0, 96, 420, 18);
  drawPerson(c, 330, 96, "#e63946", "#f2c29b", "#1d7a8c", t, false);
  const tipX = 560, tipY = 34 + f.tension * 26;
  c.strokeStyle = RODS[st.rodIdx].col; c.lineWidth = 7; c.lineCap = "round";
  c.beginPath(); c.moveTo(348, 30); c.quadraticCurveTo(470, 6 + f.tension * 30, tipX, tipY); c.stroke(); c.lineCap = "butt";
  // the fish, big and central, lunging side to side
  const fx = 700 + Math.sin(t * 0.9) * 150 - f.progress * 2.2;
  const fy = 430 + Math.cos(t * 1.7) * 56;
  const flip = Math.cos(t * 0.9) < 0;
  const size = 300 + sp.rarity * 34;
  // line from rod tip to fish mouth, taut colour by tension
  c.strokeStyle = f.tension > 0.78 ? "#ff5964" : f.tension > 0.5 ? "#ffd166" : "#ffffff";
  c.lineWidth = 3 + f.tension * 2;
  c.beginPath(); c.moveTo(tipX, tipY);
  c.quadraticCurveTo((tipX + fx) / 2, (tipY + fy) / 2 + (1 - f.tension) * 90, fx + (flip ? -size * 0.42 : size * 0.42), fy - 8);
  c.stroke();
  drawFish(c, fx, fy, size, sp, flip, t * 1.6, f.shiny, false);
  // species name tag
  panel(c, 450, 146, 380, 54, "rgba(13,47,63,0.94)", RARITY_COL[sp.rarity]);
  txt(c, (f.shiny ? "SHINY " : "") + sp.name, 640, 165, 27, "#ffffff", "center", 900);
  txt(c, RARITY[sp.rarity] + "  ·  about " + f.kg.toFixed(1) + " kg  ·  " + WATERS[st.waterIdx].name, 640, 190, 16, "#bfe9ff", "center");
  if (f.surge > 0) outlined(c, "IT SURGES — LET GO!", 640, 606, 42, "#ff5964");
  else if (f.tension > 0.8) outlined(c, "LINE SCREAMING — RELEASE!", 640, 606, 38, "#ffd166");
  else outlined(c, f.reeling ? "REELING…" : "HOLD mouse / SPACE to reel", 640, 606, 32, "#ffffff");
  drawTensionGauge(c, G);
}
function drawTensionGauge(c, G) {
  const f = G.fight;
  panel(c, 1096, 168, 150, 452, "rgba(13,47,63,0.92)", "#ffd166");
  txt(c, "TENSION", 1171, 194, 21, "#ffd166", "center", 900);
  c.fillStyle = "#10222e"; rr(c, 1146, 222, 50, 300, 12); c.fill();
  const th = 300 * Math.min(1, f.tension);
  const col = f.tension > 0.8 ? "#e63946" : f.tension > 0.55 ? "#ffb703" : "#7fb069";
  c.fillStyle = col; rr(c, 1146, 222 + 300 - th, 50, th, 12); c.fill();
  c.strokeStyle = "#ffffff"; c.lineWidth = 2;
  for (const k of [0.55, 0.8]) { c.beginPath(); c.moveTo(1140, 222 + 300 * (1 - k)); c.lineTo(1202, 222 + 300 * (1 - k)); c.stroke(); }
  txt(c, "SAFE", 1171, 540, 15, "#7fb069", "center");
  txt(c, "DANGER", 1171, 258, 15, "#ff8fa3", "center");
  txt(c, Math.round(f.tension * 100) + "%", 1171, 568, 26, "#ffffff", "center", 900);
  // catch progress
  panel(c, 300, 636, 680, 58, "rgba(13,47,63,0.92)", "#7fb069");
  txt(c, "CATCH PROGRESS", 640, 652, 17, "#b7e4a8", "center", 900);
  c.fillStyle = "#10222e"; rr(c, 324, 666, 632, 18, 9); c.fill();
  c.fillStyle = "#7fb069"; rr(c, 324, 666, 632 * Math.min(1, f.progress / 100), 18, 9); c.fill();
  txt(c, Math.round(f.progress) + "%", 640, 675, 16, "#ffffff", "center", 900);
}
export function drawHUD(c, G) {
  const st = G.state;
  panel(c, 10, 8, 1260, 92, "rgba(10,44,62,0.94)", "#ffd166");
  txt(c, "TIDELEDGER", 28, 36, 34, "#ffd166", "left", 900);
  txt(c, "36 Species · 5 Waters · 12 Baits · 9 Rods · 7-Day Market", 28, 72, 19, "#ffffff", "left", 800);
  const chips = [
    ["DAY " + st.day + " / 7", TIMES[st.timeIdx]],
    [WEATHERS[st.weatherIdx].name, TIDES[st.tideIdx].name],
    ["CAUGHT " + st.caughtTotal, "Species " + speciesLogged(st) + " / 36"],
    ["COINS " + st.coins, "Creel " + st.creel.length + " fish"],
    [BAITS[st.baitIdx].name + " x" + st.baitCounts[st.baitIdx], RODS[st.rodIdx].name],
  ];
  chips.forEach(([a, b], i) => {
    const x = 574 + i * 137;
    rr(c, x, 18, 129, 72, 10); c.fillStyle = i === 2 ? "#14532d" : "#123f57"; c.fill();
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 2; c.stroke();
    txt(c, a, x + 64, 42, a.length > 11 ? 15 : 19, "#ffffff", "center", 900);
    txt(c, b, x + 64, 68, b.length > 13 ? 13 : 16, "#bfe9ff", "center", 700);
  });
  if (G.mode === "market" || G.mode === "catch" || G.mode === "festival") return;
  // 7-day strip
  for (let d = 1; d <= 7; d++) {
    const x = 28 + (d - 1) * 44;
    c.fillStyle = d < st.day ? "#7fb069" : d === st.day ? "#ffd166" : "#23485e";
    c.beginPath(); c.arc(x + 16, 122, 16, 0, 7); c.fill();
    c.strokeStyle = "#0d2f3f"; c.lineWidth = 2; c.stroke();
    txt(c, d === 7 ? "★" : String(d), x + 16, 123, 16, d === st.day ? "#123c4d" : "#ffffff", "center", 900);
  }
  panel(c, 340, 106, 430, 32, "rgba(255,251,235,0.92)", "#8a5a33"); txt(c, st.day === 7 ? "FESTIVAL WEIGH-IN TODAY" : "Day " + st.day + " of 7 — festival weigh-in on Day 7", 354, 123, 17, "#123c4d", "left", 900);
}
export function drawWatersStrip(c, G) {
  const st = G.state;
  panel(c, 352, 140, 916, 64, "rgba(10,44,62,0.90)", "#7ed6f7");
  txt(c, "5 WATERS:", 366, 172, 18, "#7ed6f7", "left", 900);
  WATERS.forEach((w, i) => {
    const x = 462 + i * 160, sel = i === st.waterIdx;
    rr(c, x, 148, 152, 48, 10);
    c.fillStyle = sel ? "#ffd166" : "#174a63"; c.fill();
    c.strokeStyle = sel ? "#ffffff" : w.tint; c.lineWidth = sel ? 4 : 2; c.stroke();
    txt(c, (i + 1) + " " + w.name, x + 76, 166, 17, sel ? "#123c4d" : "#ffffff", "center", 900);
    txt(c, w.depth, x + 76, 186, 14, sel ? "#5d4037" : "#bfe9ff", "center", 700);
    G.buttons.push({ x, y: 148, w: 152, h: 48, action: "water:" + i });
  });
}
export function drawHintBar(c, G, text) {
  panel(c, 10, 664, 1260, 48, "rgba(10,44,62,0.94)", "#7ed6f7");
  txt(c, text, 640, 688, 20, "#ffffff", "center", 800);
}
export function drawToast(c, G) {
  if (!G.toast || G.toastT <= 0) return;
  const w = Math.min(980, 60 + G.toast.length * 11);
  panel(c, 640 - w / 2, 216, w, 52, "rgba(255,248,220,0.97)", "#e07a00");
  txt(c, G.toast, 640, 242, 22, "#5d3a1a", "center", 900);
}
