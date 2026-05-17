// Web Audio API sound engine — no external files needed
// All sounds synthesized in-browser

let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Resume if suspended (browser autoplay policy)
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Generic oscillator helper
function playOsc({ type = 'sine', freq, duration, gainPeak = 0.5, startTime = 0, ctx }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
  gain.gain.setValueAtTime(0, ctx.currentTime + startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, ctx.currentTime + startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);
  osc.start(ctx.currentTime + startTime);
  osc.stop(ctx.currentTime + startTime + duration + 0.05);
}

// Click sound — 600hz sine, 30ms — on every button tap
export function clickSound() {
  try {
    const ctx = getCtx();
    playOsc({ ctx, type: 'sine', freq: 600, duration: 0.03, gainPeak: 0.3 });
  } catch (e) {}
}

// Tick sound — 900hz sine, 80ms — for countdown timer
export function tickSound() {
  try {
    const ctx = getCtx();
    playOsc({ ctx, type: 'sine', freq: 900, duration: 0.08, gainPeak: 0.2 });
  } catch (e) {}
}

// Horn sound — ascending [440,550,660]hz square wave, 0.4s
export function hornSound() {
  try {
    const ctx = getCtx();
    [440, 550, 660].forEach((freq, i) => {
      playOsc({ ctx, type: 'square', freq, duration: 0.35, gainPeak: 0.18, startTime: i * 0.12 });
    });
  } catch (e) {}
}

// Crowd roar — multiple sawtooth oscillators, 1.2s fade
export function crowdRoar() {
  try {
    const ctx = getCtx();
    const freqs = [180, 220, 260, 300, 340, 380];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      // Add slight detune for crowd effect
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq + (Math.random() * 20 - 10), ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08 + Math.random() * 0.06, ctx.currentTime + 0.1 + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1.5);
    });
    // High-pitched cheer layer
    for (let i = 0; i < 4; i++) {
      playOsc({
        ctx,
        type: 'sine',
        freq: 800 + Math.random() * 400,
        duration: 0.8 + Math.random() * 0.4,
        gainPeak: 0.04 + Math.random() * 0.04,
        startTime: Math.random() * 0.3,
      });
    }
  } catch (e) {}
}

// Sad trombone — descending [392,349,311,277]hz
export function sadTrombone() {
  try {
    const ctx = getCtx();
    const freqs = [392, 349, 311, 277];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.28);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + i * 0.28 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.28 + 0.28);
      osc.start(ctx.currentTime + i * 0.28);
      osc.stop(ctx.currentTime + i * 0.28 + 0.32);
    });
  } catch (e) {}
}

// Vibrate helper (no-op on desktop)
export function vibrate(pattern) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch (e) {}
}

// ── Reaction sounds — one per emoji type ──────────────────────────

// 🔥 Fire — crackling ascending sawtooth burst
export function fireSound() {
  try {
    const ctx = getCtx();
    [700, 900, 1100].forEach((freq, i) =>
      playOsc({ ctx, type: 'sawtooth', freq, duration: 0.18, gainPeak: 0.12, startTime: i * 0.05 })
    );
  } catch (e) {}
}

// 💪 Strong — low thump + sharp punch
export function strongSound() {
  try {
    const ctx = getCtx();
    playOsc({ ctx, type: 'sine',   freq: 70,  duration: 0.25, gainPeak: 0.5 });
    playOsc({ ctx, type: 'square', freq: 220, duration: 0.08, gainPeak: 0.2, startTime: 0.03 });
  } catch (e) {}
}

// 😤 Angry — low growling rumble
export function angrySound() {
  try {
    const ctx = getCtx();
    playOsc({ ctx, type: 'sawtooth', freq: 110, duration: 0.3, gainPeak: 0.28 });
    playOsc({ ctx, type: 'sawtooth', freq: 140, duration: 0.2, gainPeak: 0.15, startTime: 0.05 });
  } catch (e) {}
}

// 🎉 Cheer — bright ascending major triad
export function cheerSound() {
  try {
    const ctx = getCtx();
    [523, 659, 784, 1047].forEach((freq, i) =>
      playOsc({ ctx, type: 'sine', freq, duration: 0.22, gainPeak: 0.16, startTime: i * 0.07 })
    );
  } catch (e) {}
}

// 😭 Sad — gentle descending minor notes
export function sadSound() {
  try {
    const ctx = getCtx();
    [440, 392, 349, 311].forEach((freq, i) =>
      playOsc({ ctx, type: 'sine', freq, duration: 0.25, gainPeak: 0.14, startTime: i * 0.09 })
    );
  } catch (e) {}
}

// Map reaction key → sound function
export function reactionSound(key) {
  const map = { fire: fireSound, strong: strongSound, angry: angrySound, cheer: cheerSound, sad: sadSound };
  (map[key] || clickSound)();
}

// ── Get-ready countdown beep — rising pitch as count falls ───────
export function getReadyBeep(count) {
  try {
    const ctx = getCtx();
    const freq = count <= 1 ? 1400 : count <= 2 ? 1100 : count <= 3 ? 900 : 700;
    const gain = count <= 2 ? 0.35 : 0.22;
    playOsc({ ctx, type: 'sine', freq, duration: 0.12, gainPeak: gain });
    if (count <= 1) {
      // Double beep on last second
      playOsc({ ctx, type: 'sine', freq: freq + 100, duration: 0.1, gainPeak: gain * 0.8, startTime: 0.15 });
    }
  } catch (e) {}
}

// ── Question arriving alert — fanfare burst ───────────────────────
export function questionAlertSound() {
  try {
    const ctx = getCtx();
    [440, 554, 659, 880].forEach((freq, i) =>
      playOsc({ ctx, type: 'square', freq, duration: 0.2, gainPeak: 0.15, startTime: i * 0.06 })
    );
  } catch (e) {}
}
