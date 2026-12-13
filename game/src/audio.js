// Tideledger sound: tiny WebAudio bleeps, no audio files, created on first input.
let ctx = null;
let muted = false;
export function unlockAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type, gain, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain || 0.08, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export function sfx(name) {
  if (!ctx || muted) return;
  if (name === "cast") tone(520, 0.22, "sine", 0.05, 180);
  else if (name === "splash") { tone(300, 0.16, "triangle", 0.07, 90); tone(700, 0.08, "sine", 0.03, 400); }
  else if (name === "nibble") tone(880, 0.07, "square", 0.025);
  else if (name === "bite") { tone(1180, 0.12, "square", 0.06); setTimeout(() => tone(1180, 0.12, "square", 0.06), 110); }
  else if (name === "hook") tone(660, 0.18, "triangle", 0.08, 990);
  else if (name === "reel") tone(240, 0.05, "sawtooth", 0.015, 300);
  else if (name === "snap") tone(1400, 0.25, "sawtooth", 0.07, 120);
  else if (name === "catch") { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.07), i * 95)); }
  else if (name === "coin") { tone(1320, 0.09, "square", 0.04); setTimeout(() => tone(1760, 0.14, "square", 0.04), 70); }
  else if (name === "buy") tone(740, 0.12, "triangle", 0.06, 1100);
  else if (name === "error") tone(180, 0.18, "square", 0.05, 140);
  else if (name === "day") { [392, 523, 659].forEach((f, i) => setTimeout(() => tone(f, 0.3, "sine", 0.06), i * 130)); }
}
