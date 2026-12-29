import { storage } from './storage.js';

/**
 * Studio-grade procedural Web Audio ASMR Synthesizer.
 * Zero external audio files required.
 *
 * Bus Architecture:
 *   heroBus  (high priority) ─────────────────────────┬──> master -> DynamicsCompressorNode -> destination
 *   punchBus (warm soft-sat drive) -> heroBus         │
 *   foleyBus (low priority, duckable) -> foleyFilter ─┤
 *   reverbSend -> kitchenConvolver -> reverbWet ──────┘
 */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.heroBus = null;
    this.punchBus = null;
    this.punchDrive = null;
    this.foleyBus = null;
    this.foleyFilter = null;
    this.reverbSend = null;
    this.reverbConvolver = null;
    this.reverbWet = null;
    this.compressor = null;
    this.whiteNoiseBuffer = null;
    this.pinkNoiseBuffer = null;
    this.noiseBuffer = null; // alias to whiteNoiseBuffer

    // Continuous material-aware scribble loop state
    this.scribbleGain = null;
    this.scribbleFilter = null;
    this.scribbleSource = null;
    this.scribbleOsc = null;
    this.scribbleOscGain = null;
    this.scribbleMaterial = 'steel';

    // Ducking & anti-clutter state
    this.duckUntil = 0;
    this.activeFoleyVoices = 0;
    this.maxFoleyVoices = 5;

    // Per-event cooldown tracking (seconds in AudioContext time)
    this.cooldowns = new Map();
    this.unlockBound = false;
    this.bindAutoUnlock();
  }

  // ==================== HELPERS ====================
  clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  randPitch(base, spread = 0.06) {
    return base * (1 + (Math.random() * 2 - 1) * spread);
  }

  randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  canPlay(key, minIntervalSec) {
    if (!this.ctx) return true;
    const now = this.ctx.currentTime;
    const last = this.cooldowns.get(key) ?? -10;
    if (now - last < minIntervalSec) return false;
    this.cooldowns.set(key, now);
    return true;
  }

  acquireFoleyVoice(durationSec = 0.16) {
    if (this.activeFoleyVoices >= this.maxFoleyVoices) return false;
    this.activeFoleyVoices += 1;
    setTimeout(() => {
      this.activeFoleyVoices = Math.max(0, this.activeFoleyVoices - 1);
    }, Math.max(40, Math.ceil(durationSec * 1000)));
    return true;
  }

  createPanner(panValue = 0) {
    if (!this.ctx || typeof this.ctx.createStereoPanner !== 'function') return null;
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = this.clamp(panValue, -1, 1);
    return panner;
  }

  connectToBus(node, bus, panValue = 0, reverbAmount = 0) {
    const dest = bus || this.master;
    if (!dest) return;
    let out = node;
    if (panValue !== 0) {
      const panner = this.createPanner(panValue);
      if (panner) {
        node.connect(panner);
        out = panner;
      }
    }
    out.connect(dest);
    if (reverbAmount > 0 && this.reverbSend && this.ctx) {
      const send = this.ctx.createGain();
      send.gain.value = reverbAmount;
      out.connect(send);
      send.connect(this.reverbSend);
    }
  }

  sendReverb(node, amount = 0.2) {
    if (!node || !this.reverbSend || !this.ctx || amount <= 0) return;
    const send = this.ctx.createGain();
    send.gain.value = amount;
    node.connect(send);
    send.connect(this.reverbSend);
  }

  createSoftClipCurve(amount = 2.6) {
    const samples = 512;
    const curve = new Float32Array(samples);
    const norm = Math.tanh(amount);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / (samples - 1) - 1;
      curve[i] = Math.tanh(x * amount) / norm;
    }
    return curve;
  }

  createKitchenImpulseBuffer(durationSec = 0.34) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const buffer = this.ctx.createBuffer(2, length, rate);
    // Warm cozy kitchen early reflections (small tiled room slapback)
    const reflections = [
      { ms: 9, amp: 0.48 },
      { ms: 17, amp: 0.36 },
      { ms: 26, amp: 0.28 },
      { ms: 39, amp: 0.22 },
      { ms: 54, amp: 0.16 },
    ];
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, 2.75);
        const white = Math.random() * 2 - 1;
        // Gentle lowpass smoothing so tail feels warm, never fizzy
        lp = lp * 0.62 + white * 0.38;
        data[i] = lp * env * 0.32;
      }
      for (const r of reflections) {
        const idx = Math.floor(((r.ms + ch * 2.4) / 1000) * rate);
        if (idx < length) {
          data[idx] += r.amp * (ch === 0 ? 0.95 : 0.88);
          if (idx + 1 < length) data[idx + 1] += r.amp * 0.32;
        }
      }
    }
    return buffer;
  }

  /**
   * Temporarily duck low-priority foleyBus whenever a hero event fires
   * so smashes, explosions, and final hits cut through with zero mud.
   */
  duckFoley(durationMs = 220, targetGain = 0.32) {
    if (!this.ctx || !this.foleyBus) return;
    const now = this.ctx.currentTime;
    const g = this.foleyBus.gain;
    const durSec = Math.max(0.06, durationMs / 1000);
    const attackSec = 0.012;
    const endAt = now + attackSec + durSec;
    const target = this.clamp(targetGain, 0.1, 1.0);

    try {
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.1, g.value), now);
      g.linearRampToValueAtTime(target, now + attackSec);
      const recoverAt = Math.max(endAt, this.duckUntil);
      this.duckUntil = recoverAt;
      g.linearRampToValueAtTime(1.0, recoverAt);
    } catch {
      g.setTargetAtTime(target, now, 0.008);
      g.setTargetAtTime(1.0, now + durSec, 0.08);
    }
  }

  bindAutoUnlock() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const unlock = () => {
      this.ensureContext();
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
      window.removeEventListener('click', unlock, true);
    };
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('touchstart', unlock, { capture: true, passive: true });
    window.addEventListener('click', unlock, { capture: true, passive: true });
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;

    this.ctx = new AC();

    // Master bus -> DynamicsCompressorNode -> destination (glued punch, zero clipping)
    this.master = this.ctx.createGain();
    this.master.gain.value = storage.isMuted() ? 0 : 0.88;

    this.heroBus = this.ctx.createGain();
    this.heroBus.gain.value = 1.08;

    // Warm soft-saturation sub-bus for visceral smashes, bombs & heavy anvil hits
    this.punchBus = this.ctx.createGain();
    this.punchBus.gain.value = 1.0;
    if (typeof this.ctx.createWaveShaper === 'function') {
      this.punchDrive = this.ctx.createWaveShaper();
      this.punchDrive.curve = this.createSoftClipCurve(2.2);
      this.punchDrive.oversample = '2x';
      this.punchBus.connect(this.punchDrive);
      this.punchDrive.connect(this.heroBus);
    } else {
      this.punchBus.connect(this.heroBus);
    }

    this.foleyBus = this.ctx.createGain();
    this.foleyBus.gain.value = 1.0;

    // Transparent lowpass on foleyBus; swept warm during slow-mo kill cam
    this.foleyFilter = this.ctx.createBiquadFilter();
    this.foleyFilter.type = 'lowpass';
    this.foleyFilter.frequency.value = 20000;
    this.foleyFilter.Q.value = 0.5;

    // Subtle procedural Cozy Kitchen Room Reverb bus
    this.reverbSend = this.ctx.createGain();
    this.reverbSend.gain.value = 1.0;
    this.reverbWet = this.ctx.createGain();
    this.reverbWet.gain.value = 0.24;
    if (typeof this.ctx.createConvolver === 'function') {
      this.reverbConvolver = this.ctx.createConvolver();
      this.reverbConvolver.buffer = this.createKitchenImpulseBuffer(0.36);
      this.reverbSend.connect(this.reverbConvolver);
      this.reverbConvolver.connect(this.reverbWet);
      this.reverbWet.connect(this.master);
    }

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -10;
    this.compressor.knee.value = 8;
    this.compressor.ratio.value = 6;
    this.compressor.attack.value = 0.004;
    this.compressor.release.value = 0.14;

    this.heroBus.connect(this.master);
    this.foleyBus.connect(this.foleyFilter);
    this.foleyFilter.connect(this.master);
    this.master.connect(this.compressor);
    this.compressor.connect(this.ctx.destination);

    // Cached reusable noise buffers (generated once)
    this.whiteNoiseBuffer = this.createWhiteNoiseBuffer(1.5);
    this.pinkNoiseBuffer = this.createPinkNoiseBuffer(1.5);
    this.noiseBuffer = this.whiteNoiseBuffer;
    return this.ctx;
  }

  createWhiteNoiseBuffer(durationSec) {
    const length = Math.floor(this.ctx.sampleRate * durationSec);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  createPinkNoiseBuffer(durationSec) {
    // Paul Kellet's refined pink-ish noise filter
    const length = Math.floor(this.ctx.sampleRate * durationSec);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  // ==================== SETTINGS & HAPTICS ====================
  setMuted(muted) {
    storage.setMuted(muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.88, this.ctx.currentTime, 0.02);
    }
    if (muted) {
      this.stopScribble();
    }
  }

  isMuted() {
    return storage.isMuted();
  }

  vibrate(pattern) {
    if (!storage.isHapticsEnabled()) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported devices
      }
    }
  }

  // ==================== A. MATERIAL-AWARE DRAW & DROP SOUNDS ====================
  // 1. Crisp material-flavored start tap
  strokeStart(materialId = 'steel') {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.pinkNoiseBuffer) return;
    const now = ctx.currentTime;
    const mat = materialId === 'anvil' || materialId === 'bounce' ? materialId : 'steel';

    const src = ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = this.randPitch(
      mat === 'anvil' ? 760 : mat === 'bounce' ? 2150 : 1780,
      0.07
    );
    filter.Q.value = mat === 'anvil' ? 1.5 : mat === 'bounce' ? 2.6 : 2.2;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(mat === 'anvil' ? 0.19 : 0.14, now + 0.004);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    src.connect(filter);
    filter.connect(nGain);
    this.connectToBus(nGain, this.foleyBus, 0, 0.12);
    src.start(now, Math.random() * 0.4, 0.036);

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = mat === 'bounce' ? 'sine' : 'triangle';
    const fStart = mat === 'anvil' ? 195 : mat === 'bounce' ? 410 : 380;
    const fEnd = mat === 'anvil' ? 84 : mat === 'bounce' ? 620 : 210;
    osc.frequency.setValueAtTime(this.randPitch(fStart, 0.06), now);
    osc.frequency.exponentialRampToValueAtTime(this.randPitch(fEnd, 0.06), now + 0.042);
    oGain.gain.setValueAtTime(mat === 'anvil' ? 0.15 : 0.1, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    osc.connect(oGain);
    this.connectToBus(oGain, this.foleyBus, 0, 0.15);
    osc.start(now);
    osc.stop(now + 0.052);
  }

  // 2. Material-specific continuous drawing scribble (STEEL | ANVIL | BOUNCE)
  startScribble(materialId = 'steel') {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.pinkNoiseBuffer) return;
    this.stopScribble();

    const mat = materialId === 'anvil' || materialId === 'bounce' ? materialId : 'steel';
    this.scribbleMaterial = mat;

    const src = ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    let osc = null;
    let oscGain = null;

    if (mat === 'anvil') {
      // Heavy gritty graphite/iron scrape (680Hz -> 1250Hz, Q 1.4) + 140Hz metallic hum
      filter.frequency.value = 680;
      filter.Q.value = 1.4;

      osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;
      osc.frequency.value = 140;
      oscGain = ctx.createGain();
      oscGain.gain.value = 0.0001;
      osc.connect(lp);
      lp.connect(oscGain);
      oscGain.connect(this.foleyBus);
      osc.start();
      oscGain.gain.setTargetAtTime(0.025, ctx.currentTime, 0.03);
    } else if (mat === 'bounce') {
      // Playful rubbery slide (sine 380-620Hz bend + quiet 2100Hz filtered noise)
      filter.frequency.value = 2100;
      filter.Q.value = 2.6;

      osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 380;
      oscGain = ctx.createGain();
      oscGain.gain.value = 0.0001;
      osc.connect(oscGain);
      oscGain.connect(this.foleyBus);
      osc.start();
      oscGain.gain.setTargetAtTime(0.024, ctx.currentTime, 0.025);
    } else {
      // STEEL: smooth metallic chalk glide (1650Hz -> 2600Hz, Q 2.2)
      filter.frequency.value = 1650;
      filter.Q.value = 2.2;
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.foleyBus);
    src.start();
    gain.gain.setTargetAtTime(mat === 'anvil' ? 0.048 : mat === 'bounce' ? 0.018 : 0.028, ctx.currentTime, 0.025);

    this.scribbleSource = src;
    this.scribbleFilter = filter;
    this.scribbleGain = gain;
    this.scribbleOsc = osc;
    this.scribbleOscGain = oscGain;
  }

  updateScribble(speed, materialId = null) {
    if (!this.scribbleGain || !this.scribbleFilter || !this.ctx || this.isMuted()) return;
    const mat = materialId === 'anvil' || materialId === 'bounce' || materialId === 'steel'
      ? materialId
      : this.scribbleMaterial;
    const clamped = this.clamp(speed / 14, 0, 1);
    const now = this.ctx.currentTime;

    if (mat === 'anvil') {
      const targetGain = 0.036 + clamped * 0.135;
      const targetFreq = 680 + clamped * (1250 - 680);
      this.scribbleGain.gain.setTargetAtTime(targetGain, now, 0.024);
      this.scribbleFilter.frequency.setTargetAtTime(targetFreq, now, 0.024);
      if (this.scribbleOsc && this.scribbleOscGain) {
        this.scribbleOsc.frequency.setTargetAtTime(138 + clamped * 20, now, 0.03);
        this.scribbleOscGain.gain.setTargetAtTime(0.02 + clamped * 0.04, now, 0.028);
      }
    } else if (mat === 'bounce') {
      const targetGain = 0.012 + clamped * 0.048;
      const targetFreq = 2000 + clamped * 460;
      this.scribbleGain.gain.setTargetAtTime(targetGain, now, 0.02);
      this.scribbleFilter.frequency.setTargetAtTime(targetFreq, now, 0.02);
      if (this.scribbleOsc && this.scribbleOscGain) {
        this.scribbleOsc.frequency.setTargetAtTime(380 + clamped * (620 - 380), now, 0.022);
        this.scribbleOscGain.gain.setTargetAtTime(0.022 + clamped * 0.052, now, 0.02);
      }
    } else {
      const targetGain = 0.018 + clamped * 0.105;
      const targetFreq = 1650 + clamped * (2600 - 1650);
      this.scribbleGain.gain.setTargetAtTime(targetGain, now, 0.024);
      this.scribbleFilter.frequency.setTargetAtTime(targetFreq, now, 0.024);
    }
  }

  stopScribble() {
    const gain = this.scribbleGain;
    const src = this.scribbleSource;
    const osc = this.scribbleOsc;
    const oscGain = this.scribbleOscGain;
    this.scribbleSource = null;
    this.scribbleFilter = null;
    this.scribbleGain = null;
    this.scribbleOsc = null;
    this.scribbleOscGain = null;

    if (this.ctx) {
      const now = this.ctx.currentTime;
      if (gain) gain.gain.setTargetAtTime(0.0001, now, 0.018);
      if (oscGain) oscGain.gain.setTargetAtTime(0.0001, now, 0.018);
    }
    if (src || osc) {
      setTimeout(() => {
        try {
          if (src) {
            src.stop();
            src.disconnect();
          }
        } catch {
          // already stopped
        }
        try {
          if (osc) {
            osc.stop();
            osc.disconnect();
          }
        } catch {
          // already stopped
        }
      }, 80);
    }
  }

  // 3. Soft muffled wood bump + gentle double-blip
  blockedBonk() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('bonk', 0.11)) return;
    const now = ctx.currentTime;

    const bump = ctx.createOscillator();
    const bGain = ctx.createGain();
    bump.type = 'triangle';
    bump.frequency.setValueAtTime(this.randPitch(165, 0.06), now);
    bump.frequency.exponentialRampToValueAtTime(72, now + 0.08);
    bGain.gain.setValueAtTime(0.14, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    bump.connect(bGain);
    this.connectToBus(bGain, this.heroBus, 0, 0.14);
    bump.start(now);
    bump.stop(now + 0.09);

    [220, 170].forEach((f, idx) => {
      const t = now + idx * 0.048;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.randPitch(f, 0.05), t);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(gain);
      gain.connect(this.heroBus);
      osc.start(t);
      osc.stop(t + 0.05);
    });

    this.vibrate(10);
  }

  blockedBuzz() {
    this.blockedBonk();
  }

  /** Bright filtered noise plus ringing partials; the base for glass, rope and knife sounds. */
  playSnap(key, { noiseHz, noiseQ = 1, noiseGain, noiseDur, partials = [], ring = 0.2, ringGain = 0.05, glide = 1, buzz }) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.pinkNoiseBuffer || !this.canPlay(key, 0.06)) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = this.randPitch(noiseHz, 0.08);
    filter.Q.value = noiseQ;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(noiseGain, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + noiseDur);
    src.connect(filter);
    filter.connect(gain);
    this.connectToBus(gain, this.foleyBus, 0, 0.2);
    src.start(now, Math.random() * 0.3, noiseDur + 0.02);

    partials.forEach((hz, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const at = now + i * 0.012;
      const pitch = this.randPitch(hz, 0.05);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, at);
      osc.frequency.exponentialRampToValueAtTime(pitch * glide, at + ring);
      g.gain.setValueAtTime(ringGain, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + ring);
      osc.connect(g);
      this.connectToBus(g, this.foleyBus, 0, 0.25);
      osc.start(at);
      osc.stop(at + ring + 0.02);
    });
    if (buzz) this.vibrate(buzz);
  }

  glassBreak() {
    this.playSnap('glassBreak', { noiseHz: 5200, noiseQ: 0.6, noiseGain: 0.75, noiseDur: 0.28, partials: [2350, 3120, 4180, 5320], ring: 0.32, buzz: [18, 12, 24] });
  }

  ropeSnap() {
    this.playSnap('ropeSnap', { noiseHz: 1900, noiseQ: 1.4, noiseGain: 0.6, noiseDur: 0.06, partials: [240], ring: 0.22, ringGain: 0.16, glide: 0.45, buzz: 16 });
  }

  bladeSlice() {
    this.playSnap('bladeSlice', { noiseHz: 6400, noiseQ: 2.2, noiseGain: 0.6, noiseDur: 0.13, partials: [3400], ring: 0.24, ringGain: 0.035, glide: 1.12, buzz: 18 });
  }

  // 4. Subtle crisp warning chime when ink crosses below 25%
  inkLowTick() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('inkLow', 0.35)) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.05);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    this.connectToBus(gain, this.heroBus, 0, 0.2);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  // 5. Weighty air rush + soft pitch drop scaled by stroke length
  dropWhoosh(strokeLength = 120) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.pinkNoiseBuffer) return;
    const now = ctx.currentTime;

    const weight = this.clamp(strokeLength / 260, 0, 1);
    const dur = 0.14 + weight * 0.11;

    const src = ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(this.randPitch(820 - weight * 180, 0.06), now);
    filter.frequency.exponentialRampToValueAtTime(190 - weight * 40, now + dur);
    filter.Q.value = 1.4;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.13 + weight * 0.1, now + 0.025);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(nGain);
    this.connectToBus(nGain, this.foleyBus, 0, 0.18);
    src.start(now, Math.random() * 0.3, dur + 0.02);

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'triangle';
    const startFreq = this.randPitch(420 - weight * 150, 0.06);
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(105 - weight * 32, now + dur);
    oGain.gain.setValueAtTime(0.075 + weight * 0.04, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(oGain);
    oGain.connect(this.foleyBus);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  // ==================== B. MATERIAL PAIR-AWARE PHYSICS IMPACTS (foleyBus) ====================
  // 6. Quiet soft descending air whoosh when a heavy stroke falls fast (> 8.5)
  fallWhistle(speed = 9) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.pinkNoiseBuffer || !this.canPlay('fallWhistle', 0.25)) return;
    const now = ctx.currentTime;
    const amt = this.clamp((speed - 8) / 8, 0.2, 1);

    const src = ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(this.randPitch(980, 0.06), now);
    filter.frequency.exponentialRampToValueAtTime(400, now + 0.2);
    filter.Q.value = 3.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055 * amt, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    src.connect(filter);
    filter.connect(gain);
    this.connectToBus(gain, this.foleyBus, 0, 0.16);
    src.start(now, Math.random() * 0.4, 0.22);
  }

  /**
   * 7. Unified material pair-aware collision impact with kitchen room depth.
   * strokeMat: 'steel' | 'anvil' | 'bounce' | null
   * surfaceMat: 'wood' | 'grill' | 'marble' | 'crate'
   * Enforces global 45ms foley cooldown + voice cap so domino chains never clip or mud.
   */
  materialImpact(strokeMat = null, surfaceMat = 'wood', intensity = 0.5) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const v = this.clamp(intensity, 0.18, 1);
    const sMat = strokeMat === 'anvil' || strokeMat === 'steel' || strokeMat === 'bounce' ? strokeMat : null;
    const surf = surfaceMat === 'grill' || surfaceMat === 'brass'
      ? 'grill'
      : surfaceMat === 'marble' || surfaceMat === 'ice'
        ? 'marble'
        : surfaceMat === 'crate'
          ? 'crate'
          : 'wood';

    // Global 45ms cooldown on non-hero foley impacts + simultaneous voice cap
    if (!this.canPlay('foleyImpact', 0.045)) return;
    const perKey = sMat ? `imp_${sMat}` : `imp_${surf}`;
    if (!this.canPlay(perKey, sMat === 'bounce' ? 0.065 : 0.05)) return;
    if (!this.acquireFoleyVoice(sMat === 'anvil' ? 0.3 : sMat === 'bounce' ? 0.26 : 0.14)) return;

    const now = ctx.currentTime;
    const p = this.randPitch(1, 0.07);
    const hardSurface = surf === 'grill' || surf === 'marble';

    if (sMat === 'anvil') {
      // Heavy forged iron CLANG! — punchy transient + deep sub + rich inharmonic partials + room tail
      const sub = ctx.createOscillator();
      const sGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(138 * p, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.2);
      sGain.gain.setValueAtTime((hardSurface ? 0.36 : 0.32) * v, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      sub.connect(sGain);
      this.connectToBus(sGain, this.punchBus, 0, 0.15);
      sub.start(now);
      sub.stop(now + 0.24);

      if (this.whiteNoiseBuffer) {
        const hit = ctx.createBufferSource();
        hit.buffer = this.whiteNoiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2600 * p;
        bp.Q.value = 1.6;
        const hGain = ctx.createGain();
        hGain.gain.setValueAtTime(0.24 * v, now);
        hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
        hit.connect(bp);
        bp.connect(hGain);
        this.connectToBus(hGain, this.foleyBus, 0, 0.28);
        hit.start(now, Math.random() * 0.3, 0.038);
      }

      const decayScale = hardSurface ? 1.15 : 0.58;
      const ringGainScale = hardSurface ? 1.05 : 0.52;
      const partials = [
        { f: 224 * p, g: 0.17 * v * ringGainScale, d: 0.3 * decayScale, type: 'triangle' },
        { f: 356 * p, g: 0.11 * v * ringGainScale, d: 0.26 * decayScale, type: 'sine' },
        { f: 562 * p, g: 0.08 * v * ringGainScale, d: 0.22 * decayScale, type: 'sine' },
        { f: 890 * p, g: 0.05 * v * ringGainScale, d: 0.18 * decayScale, type: 'sine' },
      ];
      partials.forEach((pt) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = pt.type;
        osc.frequency.setValueAtTime(pt.f, now);
        osc.frequency.exponentialRampToValueAtTime(pt.f * 0.975, now + pt.d);
        gain.gain.setValueAtTime(pt.g, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + pt.d);
        osc.connect(gain);
        this.connectToBus(gain, this.foleyBus, 0, hardSurface ? 0.34 : 0.16);
        osc.start(now);
        osc.stop(now + pt.d + 0.02);
      });

      if (!hardSurface && this.pinkNoiseBuffer) {
        this.playWoodKnockLayer(now, v * 0.72, 430 * p);
      }
      if (v > 0.55) this.vibrate(20);
      return;
    }

    if (sMat === 'steel') {
      // Crisp resonant machined steel TINK-CLANK! + subtle shimmer + room tail
      const ringAmp = hardSurface ? 1.08 : 0.76;
      const decay = hardSurface ? 0.14 : 0.1;
      [
        { f: 680, g: 0.125, type: 'triangle' },
        { f: 1040, g: 0.088, type: 'sine' },
        { f: 1780, g: 0.048, type: 'sine' },
      ].forEach((pt) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = pt.type;
        osc.frequency.setValueAtTime(pt.f * p, now);
        osc.frequency.exponentialRampToValueAtTime(pt.f * p * 0.97, now + decay);
        gain.gain.setValueAtTime(pt.g * v * ringAmp, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + decay);
        osc.connect(gain);
        this.connectToBus(gain, this.foleyBus, 0, hardSurface ? 0.3 : 0.18);
        osc.start(now);
        osc.stop(now + decay + 0.018);
      });

      if (this.whiteNoiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.whiteNoiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = (hardSurface ? 2800 : 1950) * p;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.11 * v, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
        src.connect(hp);
        hp.connect(nGain);
        this.connectToBus(nGain, this.foleyBus, 0, 0.22);
        src.start(now, Math.random() * 0.3, 0.032);
      }

      if (!hardSurface) {
        this.playWoodKnockLayer(now, v * 0.52, 460 * p);
      }
      if (v > 0.78) this.vibrate(10);
      return;
    }

    if (sMat === 'bounce') {
      // Big juicy elastic spring BOOOING! with overshoot & warm harmonic layer
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      const hGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(185 * p, now);
      osc.frequency.exponentialRampToValueAtTime(560 * p, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(265 * p, now + 0.19);
      osc.frequency.exponentialRampToValueAtTime(320 * p, now + 0.26);

      harm.type = 'triangle';
      harm.frequency.setValueAtTime(370 * p, now);
      harm.frequency.exponentialRampToValueAtTime(1120 * p, now + 0.08);
      harm.frequency.exponentialRampToValueAtTime(530 * p, now + 0.19);

      lfo.frequency.value = 21;
      lfoGain.gain.value = 34 * v;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.22 * v, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      hGain.gain.setValueAtTime(0.065 * v, now);
      hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      harm.connect(hGain);
      this.connectToBus(gain, this.foleyBus, 0, 0.22);
      this.connectToBus(hGain, this.foleyBus, 0, 0.2);
      osc.start(now);
      harm.start(now);
      lfo.start(now);
      osc.stop(now + 0.29);
      harm.stop(now + 0.2);
      lfo.stop(now + 0.29);
      this.vibrate(14);
      return;
    }

    // Surface-only impacts (no stroke material)
    if (surf === 'grill') {
      const f1 = this.randPitch(340, 0.07);
      const f2 = this.randPitch(520, 0.07);
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g1 = ctx.createGain();
      const g2 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(f1, now);
      osc1.frequency.exponentialRampToValueAtTime(f1 * 0.92, now + 0.13);
      g1.gain.setValueAtTime(0.125 * v, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(f2, now);
      osc2.frequency.exponentialRampToValueAtTime(f2 * 0.94, now + 0.11);
      g2.gain.setValueAtTime(0.075 * v, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.115);

      osc1.connect(g1);
      osc2.connect(g2);
      this.connectToBus(g1, this.foleyBus, 0, 0.28);
      this.connectToBus(g2, this.foleyBus, 0, 0.28);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.15);
      osc2.stop(now + 0.12);
    } else if (surf === 'marble') {
      if (this.whiteNoiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.whiteNoiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = this.randPitch(2100, 0.08);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.13 * v, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
        src.connect(hp);
        hp.connect(nGain);
        this.connectToBus(nGain, this.foleyBus, 0, 0.32);
        src.start(now, Math.random() * 0.3, 0.032);
      }
      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.randPitch(310, 0.07), now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);
      oGain.gain.setValueAtTime(0.145 * v, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.088);
      osc.connect(oGain);
      this.connectToBus(oGain, this.foleyBus, 0, 0.25);
      osc.start(now);
      osc.stop(now + 0.095);
    } else {
      // WOOD / CRATE: crisp resonant hollow hardwood THOCK!
      this.playWoodKnockLayer(now, v, (surf === 'crate' ? 495 : 445) * p);
    }

    if (v > 0.78) {
      this.vibrate(10);
    }
  }

  playWoodKnockLayer(now, v, noiseFreq = 445) {
    const ctx = this.ctx;
    if (!ctx) return;
    // Resonant hardwood body
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.randPitch(175, 0.07), now);
    osc.frequency.exponentialRampToValueAtTime(66, now + 0.095);
    oGain.gain.setValueAtTime(0.18 * v, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.105);
    osc.connect(oGain);
    this.connectToBus(oGain, this.foleyBus, 0, 0.16);
    osc.start(now);
    osc.stop(now + 0.11);

    // Hollow woody cavity resonance
    if (this.pinkNoiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = noiseFreq;
      bp.Q.value = 4.0;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.15 * v, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
      src.connect(bp);
      bp.connect(nGain);
      this.connectToBus(nGain, this.foleyBus, 0, 0.22);
      src.start(now, Math.random() * 0.4, 0.056);
    }

    // Crisp contact tick
    if (this.whiteNoiseBuffer) {
      const tap = this.ctx.createBufferSource();
      tap.buffer = this.whiteNoiseBuffer;
      const tp = this.ctx.createBiquadFilter();
      tp.type = 'bandpass';
      tp.frequency.value = this.randPitch(1650, 0.1);
      tp.Q.value = 2.0;
      const tGain = ctx.createGain();
      tGain.gain.setValueAtTime(0.08 * v, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      tap.connect(tp);
      tp.connect(tGain);
      tGain.connect(this.foleyBus);
      tap.start(now, Math.random() * 0.3, 0.022);
    }
  }

  // Backward-compatible wrappers delegating to unified materialImpact
  materialThud(material = 'wood', intensity = 0.5, _impactPos = null) {
    this.materialImpact(null, material, intensity);
  }

  woodThud(intensity = 0.5) {
    this.materialImpact(null, 'wood', intensity);
  }

  crateClatter(intensity = 0.5) {
    this.materialImpact(null, 'crate', intensity);
  }

  anvilClang(intensity = 0.7, surfaceMat = 'wood') {
    this.materialImpact('anvil', surfaceMat, intensity);
  }

  steelHit(intensity = 0.5, surfaceMat = 'wood') {
    this.materialImpact('steel', surfaceMat, intensity);
  }

  bounceBoing(intensity = 0.7, surfaceMat = 'wood') {
    this.materialImpact('bounce', surfaceMat, intensity);
  }

  // 8. Subtle short wooden creak for rapid seesaw tilt (throttled 220ms)
  seesawCreak(angularSpeed = 0.12) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('creak', 0.22)) return;
    const now = ctx.currentTime;
    const v = this.clamp(Math.abs(angularSpeed) / 0.25, 0.25, 1);

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(this.randPitch(380, 0.07), now);
    osc.frequency.linearRampToValueAtTime(this.randPitch(295, 0.07), now + 0.07);

    filter.type = 'bandpass';
    filter.frequency.value = this.randPitch(440, 0.08);
    filter.Q.value = 6.5;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.048 * v, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(filter);
    filter.connect(gain);
    this.connectToBus(gain, this.foleyBus, 0, 0.18);
    osc.start(now);
    osc.stop(now + 0.082);
  }

  // ==================== C. SIGNATURE CHARACTER SMASH, VOICES & BREAKAGE ====================
  // 9. Cute tiny high-pitched cartoon "eek!" / gulp when veggie gets scared
  veggieGulp() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('gulp', 0.28)) return;
    const now = ctx.currentTime;
    const p = this.randPitch(1, 0.08);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 * p, now);
    osc.frequency.exponentialRampToValueAtTime(920 * p, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(610 * p, now + 0.1);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.082, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    this.connectToBus(gain, this.foleyBus, 0, 0.16);
    osc.start(now);
    osc.stop(now + 0.115);
  }

  // 10. Ultra-quiet pit-pat footstep tick when veggies hop nervously
  veggieHopTick() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('hopTick', 0.28)) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.randPitch(340, 0.09), now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.018);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

    osc.connect(gain);
    gain.connect(this.foleyBus);
    osc.start(now);
    osc.stop(now + 0.024);
  }

  // 11. Rising rubbery squeak with light vibrato during pinning/crushing
  squashSqueak(progress = 0.5) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('squeak', 0.14)) return;
    const now = ctx.currentTime;
    const p = this.clamp(progress, 0, 1);
    const startFreq = this.randPitch(360 + p * 220, 0.06);
    const endFreq = Math.min(880, startFreq * 1.48);

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.1);

    lfo.frequency.value = 26;
    lfoGain.gain.value = 22;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.115, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    this.connectToBus(gain, this.foleyBus, 0, 0.2);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.13);
    lfo.stop(now + 0.13);
  }

  // 12. TOMATO — Juicy Fleshy Slap + Wet Squelch + Driven Sub Pop + 3 Droplet Blips (heroBus)
  tomatoSplat(velocity = 4, combo = 1) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.pinkNoiseBuffer) return;
    this.duckFoley(260, 0.3);

    const now = ctx.currentTime;
    const velNorm = this.clamp(velocity / 10, 0, 1);
    const pitch = this.randPitch(
      Math.min(1.42, 0.94 + velNorm * 0.2 + Math.min(5, combo - 1) * 0.055),
      0.06
    );
    const amp = 0.88 + velNorm * 0.24;

    // Layer 0: Crisp fleshy slap transient (0–32ms)
    if (this.whiteNoiseBuffer) {
      const slap = ctx.createBufferSource();
      slap.buffer = this.whiteNoiseBuffer;
      const slapBp = ctx.createBiquadFilter();
      slapBp.type = 'bandpass';
      slapBp.frequency.value = 1850 * pitch;
      slapBp.Q.value = 1.6;
      const slapGain = ctx.createGain();
      slapGain.gain.setValueAtTime(0.001, now);
      slapGain.gain.linearRampToValueAtTime(0.32 * amp, now + 0.003);
      slapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
      slap.connect(slapBp);
      slapBp.connect(slapGain);
      this.connectToBus(slapGain, this.punchBus, 0, 0.24);
      slap.start(now, Math.random() * 0.3, 0.042);
    }

    // Layer 1: Wet Squelch Body — pinkNoise through resonant bandpass (Q 3.0), 920 -> 195 -> 380Hz over 205ms
    const src = ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 3.0;
    filter.frequency.setValueAtTime(920 * pitch, now);
    filter.frequency.exponentialRampToValueAtTime(195 * pitch, now + 0.11);
    filter.frequency.exponentialRampToValueAtTime(380 * pitch, now + 0.205);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.55 * amp, now + 0.01);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.215);
    src.connect(filter);
    filter.connect(nGain);
    this.connectToBus(nGain, this.punchBus, 0, 0.28);
    src.start(now, Math.random() * 0.4, 0.23);

    // Layer 2: Driven Meaty Sub Pop — sine sweeping 275Hz -> 58Hz in 125ms
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(275 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(58 * pitch, now + 0.125);
    oGain.gain.setValueAtTime(0.38 * amp, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.135);
    osc.connect(oGain);
    this.connectToBus(oGain, this.punchBus, 0, 0.12);
    osc.start(now);
    osc.stop(now + 0.145);

    // Layer 3: Juice Droplet Tail — 3 staggered sine blips in stereo with kitchen reverb
    const drops = [
      { offset: 0.068, f0: 520, f1: 880, dur: 0.048, gain: 0.115, pan: -0.28 },
      { offset: 0.112, f0: 660, f1: 1080, dur: 0.045, gain: 0.095, pan: 0.26 },
      { offset: 0.155, f0: 780, f1: 1260, dur: 0.04, gain: 0.072, pan: -0.08 },
    ];
    drops.forEach((d) => {
      const t = now + d.offset;
      const b = ctx.createOscillator();
      const bGain = ctx.createGain();
      b.type = 'sine';
      b.frequency.setValueAtTime(d.f0 * pitch, t);
      b.frequency.exponentialRampToValueAtTime(d.f1 * pitch, t + d.dur);
      bGain.gain.setValueAtTime(0.001, t);
      bGain.gain.linearRampToValueAtTime(d.gain * amp, t + 0.006);
      bGain.gain.exponentialRampToValueAtTime(0.001, t + d.dur);
      b.connect(bGain);
      this.connectToBus(bGain, this.heroBus, d.pan, 0.34);
      b.start(t);
      b.stop(t + d.dur + 0.01);
    });

    this.vibrate(28);
  }

  // 13. ONION — Crisp 5-Stage Layered Papery Crunch (ZERO watery sub-boom!) (heroBus)
  onionCrunch(velocity = 4, combo = 1) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.whiteNoiseBuffer) return;
    this.duckFoley(240, 0.3);

    const now = ctx.currentTime;
    const velNorm = this.clamp(velocity / 10, 0, 1);
    const pitch = this.randPitch(
      Math.min(1.4, 0.94 + velNorm * 0.18 + Math.min(5, combo - 1) * 0.055),
      0.06
    );
    const amp = 0.9 + velNorm * 0.24;

    // Layer 1: 5-Stage Layer Snap — staggered whiteNoise bursts across 0..108ms
    const stages = [
      { offset: 0, freq: 1650, type: 'bandpass', q: 2.6, dur: 0.048, gain: 0.32 },
      { offset: 0.02, freq: 2350, type: 'bandpass', q: 3.0, dur: 0.044, gain: 0.28 },
      { offset: 0.044, freq: 3000, type: 'highpass', q: 1.7, dur: 0.042, gain: 0.23 },
      { offset: 0.072, freq: 3700, type: 'highpass', q: 1.9, dur: 0.038, gain: 0.19 },
      { offset: 0.102, freq: 4400, type: 'highpass', q: 2.1, dur: 0.034, gain: 0.14 },
    ];
    stages.forEach((s, idx) => {
      const t = now + s.offset;
      const src = ctx.createBufferSource();
      src.buffer = this.whiteNoiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = s.type;
      filter.frequency.setValueAtTime(s.freq * pitch, t);
      filter.Q.value = s.q;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(s.gain * amp, t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.001, t + s.dur);
      src.connect(filter);
      filter.connect(gain);
      this.connectToBus(gain, this.punchBus, (idx % 2 === 0 ? -1 : 1) * 0.18, 0.26);
      src.start(t, Math.random() * 0.4, s.dur + 0.01);
    });

    // Layer 2: Hollow Dry Crisp — short triangle + square micro-click (430->185Hz, 42ms, bp 1180Hz)
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1180 * pitch;
    bp.Q.value = 2.0;
    this.connectToBus(bp, this.punchBus, 0, 0.2);

    const tri = ctx.createOscillator();
    const tGain = ctx.createGain();
    tri.type = 'triangle';
    tri.frequency.setValueAtTime(430 * pitch, now);
    tri.frequency.exponentialRampToValueAtTime(185 * pitch, now + 0.042);
    tGain.gain.setValueAtTime(0.24 * amp, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.044);
    tri.connect(tGain);
    tGain.connect(bp);
    tri.start(now);
    tri.stop(now + 0.05);

    const sq = ctx.createOscillator();
    const sGain = ctx.createGain();
    sq.type = 'square';
    sq.frequency.setValueAtTime(430 * pitch, now);
    sq.frequency.exponentialRampToValueAtTime(185 * pitch, now + 0.042);
    sGain.gain.setValueAtTime(0.125 * amp, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.044);
    sq.connect(sGain);
    sGain.connect(bp);
    sq.start(now);
    sq.stop(now + 0.05);

    this.vibrate(24);
  }

  // 14. CHILI — Fiery Sizzle + Flame Whoosh + Ignition Poof + 4 Ember Crackles (heroBus)
  chiliSizzle(velocity = 4, combo = 1) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.whiteNoiseBuffer || !this.pinkNoiseBuffer) return;
    this.duckFoley(280, 0.3);

    const now = ctx.currentTime;
    const velNorm = this.clamp(velocity / 10, 0, 1);
    const pitch = this.randPitch(
      Math.min(1.42, 0.94 + velNorm * 0.2 + Math.min(5, combo - 1) * 0.05),
      0.06
    );
    const amp = 0.88 + velNorm * 0.24;

    // Layer 0: Fiery ignition poof (low-mid thump)
    const poof = ctx.createOscillator();
    const pGain = ctx.createGain();
    poof.type = 'sine';
    poof.frequency.setValueAtTime(220 * pitch, now);
    poof.frequency.exponentialRampToValueAtTime(75 * pitch, now + 0.11);
    pGain.gain.setValueAtTime(0.24 * amp, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    poof.connect(pGain);
    this.connectToBus(pGain, this.punchBus, 0, 0.16);
    poof.start(now);
    poof.stop(now + 0.13);

    // Layer 1: Hot Sizzle — whiteNoise bandpass (Q 1.35) sweeping 4700Hz -> 1450Hz over 340ms
    const sizzleSrc = ctx.createBufferSource();
    sizzleSrc.buffer = this.whiteNoiseBuffer;
    const sizzleFilter = ctx.createBiquadFilter();
    sizzleFilter.type = 'bandpass';
    sizzleFilter.Q.value = 1.35;
    sizzleFilter.frequency.setValueAtTime(4700 * pitch, now);
    sizzleFilter.frequency.exponentialRampToValueAtTime(1450 * pitch, now + 0.34);
    const sizzleGain = ctx.createGain();
    sizzleGain.gain.setValueAtTime(0.001, now);
    sizzleGain.gain.linearRampToValueAtTime(0.32 * amp, now + 0.015);
    sizzleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    sizzleSrc.connect(sizzleFilter);
    sizzleFilter.connect(sizzleGain);
    this.connectToBus(sizzleGain, this.heroBus, 0, 0.24);
    sizzleSrc.start(now, Math.random() * 0.3, 0.36);

    // Layer 2: Flame Whoosh — pinkNoise bandpass sweeping 480 -> 1550 -> 440Hz over 240ms
    const whooshSrc = ctx.createBufferSource();
    whooshSrc.buffer = this.pinkNoiseBuffer;
    const whooshFilter = ctx.createBiquadFilter();
    whooshFilter.type = 'bandpass';
    whooshFilter.Q.value = 1.9;
    whooshFilter.frequency.setValueAtTime(480 * pitch, now);
    whooshFilter.frequency.exponentialRampToValueAtTime(1550 * pitch, now + 0.08);
    whooshFilter.frequency.exponentialRampToValueAtTime(440 * pitch, now + 0.24);
    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0.001, now);
    whooshGain.gain.linearRampToValueAtTime(0.42 * amp, now + 0.045);
    whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    whooshSrc.connect(whooshFilter);
    whooshFilter.connect(whooshGain);
    this.connectToBus(whooshGain, this.punchBus, 0, 0.28);
    whooshSrc.start(now, Math.random() * 0.35, 0.26);

    // Layer 3: 4 Ember Crackles in stereo across 75–250ms
    const emberOffsets = [
      this.randRange(0.075, 0.1),
      this.randRange(0.115, 0.145),
      this.randRange(0.16, 0.195),
      this.randRange(0.21, 0.25),
    ];
    emberOffsets.forEach((off, idx) => {
      const t = now + off;
      const dur = this.randRange(0.018, 0.028);
      const ember = ctx.createOscillator();
      const eGain = ctx.createGain();
      ember.type = 'triangle';
      const f = this.randRange(960, 1920) * pitch;
      ember.frequency.setValueAtTime(f, t);
      ember.frequency.exponentialRampToValueAtTime(f * 0.36, t + dur);
      eGain.gain.setValueAtTime((0.11 - idx * 0.015) * amp, t);
      eGain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      ember.connect(eGain);
      this.connectToBus(eGain, this.heroBus, (idx % 2 === 0 ? -1 : 1) * 0.28, 0.28);
      ember.start(t);
      ember.stop(t + dur + 0.008);
    });

    this.vibrate([22, 14, 28]);
  }

  // 15. Sharp dry wood snap (crate first damage stage)
  crateCrack() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.whiteNoiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = this.randPitch(1900, 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    src.connect(filter);
    filter.connect(gain);
    this.connectToBus(gain, this.foleyBus, 0, 0.22);
    src.start(now, Math.random() * 0.3, 0.07);

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.randPitch(280, 0.08), now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.08);
    oGain.gain.setValueAtTime(0.2, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(oGain);
    this.connectToBus(oGain, this.foleyBus, 0, 0.16);
    osc.start(now);
    osc.stop(now + 0.095);

    this.vibrate(14);
  }

  // 16. Heavy wood crash + 4 staggered splinter clacks across 0..145ms
  crateShatter() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.whiteNoiseBuffer) return;
    const now = ctx.currentTime;

    const punch = ctx.createBufferSource();
    punch.buffer = this.whiteNoiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, now);
    lp.frequency.exponentialRampToValueAtTime(210, now + 0.18);
    const pGain = ctx.createGain();
    pGain.gain.setValueAtTime(0.34, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    punch.connect(lp);
    lp.connect(pGain);
    this.connectToBus(pGain, this.punchBus, 0, 0.24);
    punch.start(now, Math.random() * 0.3, 0.2);

    const offsets = [0, 0.04, 0.088, 0.135];
    offsets.forEach((off, i) => {
      const t = now + off;
      const src = ctx.createBufferSource();
      src.buffer = this.whiteNoiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = this.randPitch(920 + i * 290, 0.12);
      bp.Q.value = 1.9;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24 - i * 0.035, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      src.connect(bp);
      bp.connect(gain);
      this.connectToBus(gain, this.heroBus, (i % 2 === 0 ? -1 : 1) * 0.22, 0.26);
      src.start(t, Math.random() * 0.4, 0.09);
    });

    this.vibrate([22, 14, 18]);
  }

  // 17. GOLDEN EGG GRAZED — Delicate porcelain tink! (2800Hz + 4100Hz micro-bell, 110ms)
  eggGrazed() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const p = this.randPitch(1, 0.03);

    [
      { f: 2800 * p, g: 0.13 },
      { f: 4100 * p, g: 0.085 },
    ].forEach((part) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(part.f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(part.g, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      this.connectToBus(gain, this.heroBus, 0, 0.36);
      osc.start(now);
      osc.stop(now + 0.12);
    });

    this.vibrate([12, 18, 12]);
  }

  eggWarn() {
    this.eggGrazed();
  }

  // 18. GOLDEN EGG BREAK — Bright Porcelain Shell Crack + Yolk Plop + Comic Sigh (heroBus)
  eggBreak() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.whiteNoiseBuffer) return;
    this.duckFoley(320, 0.26);

    const now = ctx.currentTime;
    const p = this.randPitch(1, 0.04);

    // 2 crisp highpass 3400Hz micro-snaps (0ms, 28ms)
    [0, 0.028].forEach((off, idx) => {
      const t = now + off;
      const src = ctx.createBufferSource();
      src.buffer = this.whiteNoiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 3400 * p;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.34 : 0.26, t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.042);
      src.connect(hp);
      hp.connect(gain);
      this.connectToBus(gain, this.heroBus, (idx === 0 ? -0.15 : 0.15), 0.34);
      src.start(t, Math.random() * 0.3, 0.048);
    });

    // Bright ceramic shard ring (1950Hz + 2920Hz + 4250Hz)
    [
      { f: 1950 * p, g: 0.14, d: 0.16, pan: -0.15 },
      { f: 2920 * p, g: 0.095, d: 0.15, pan: 0.18 },
      { f: 4250 * p, g: 0.055, d: 0.12, pan: 0.0 },
    ].forEach((pt) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pt.f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(pt.g, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, now + pt.d);
      osc.connect(gain);
      this.connectToBus(gain, this.heroBus, pt.pan, 0.38);
      osc.start(now);
      osc.stop(now + pt.d + 0.015);
    });

    // Soft low yolk plop (210Hz -> 62Hz at +45ms)
    const yolkT = now + 0.045;
    const yolk = ctx.createOscillator();
    const yGain = ctx.createGain();
    yolk.type = 'sine';
    yolk.frequency.setValueAtTime(210 * p, yolkT);
    yolk.frequency.exponentialRampToValueAtTime(62 * p, yolkT + 0.14);
    yGain.gain.setValueAtTime(0.28, yolkT);
    yGain.gain.exponentialRampToValueAtTime(0.001, yolkT + 0.15);
    yolk.connect(yGain);
    this.connectToBus(yGain, this.punchBus, 0, 0.16);
    yolk.start(yolkT);
    yolk.stop(yolkT + 0.16);

    // Expressive descending comic sigh (soft formant-filtered sawtooth)
    const sighT = now + 0.085;
    const sigh = ctx.createOscillator();
    const sFilt = ctx.createBiquadFilter();
    const sGain = ctx.createGain();
    sigh.type = 'sawtooth';
    sFilt.type = 'bandpass';
    sFilt.frequency.setValueAtTime(1100, sighT);
    sFilt.frequency.exponentialRampToValueAtTime(420, sighT + 0.32);
    sFilt.Q.value = 2.4;
    sigh.frequency.setValueAtTime(460, sighT);
    sigh.frequency.exponentialRampToValueAtTime(165, sighT + 0.32);
    sGain.gain.setValueAtTime(0.001, sighT);
    sGain.gain.linearRampToValueAtTime(0.16, sighT + 0.025);
    sGain.gain.exponentialRampToValueAtTime(0.001, sighT + 0.34);
    sigh.connect(sFilt);
    sFilt.connect(sGain);
    this.connectToBus(sGain, this.heroBus, 0, 0.3);
    sigh.start(sighT);
    sigh.stop(sighT + 0.36);

    this.vibrate([50, 30, 50]);
  }

  eggCrack() {
    this.eggBreak();
  }

  // ==================== D. SPECIAL PROPS & CHAIN-REACTION SFX ====================
  // 19. Deep liquid plop + 4 ascending bubbly pops + warm happy "yum!" bell
  soupPlop() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const plop = ctx.createOscillator();
    const pGain = ctx.createGain();
    plop.type = 'sine';
    plop.frequency.setValueAtTime(185, now);
    plop.frequency.exponentialRampToValueAtTime(440, now + 0.06);
    plop.frequency.exponentialRampToValueAtTime(235, now + 0.14);
    pGain.gain.setValueAtTime(0.28, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    plop.connect(pGain);
    this.connectToBus(pGain, this.heroBus, 0, 0.28);
    plop.start(now);
    plop.stop(now + 0.16);

    [280, 390, 520, 680].forEach((f, i) => {
      const t = now + 0.05 + i * 0.042;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.randPitch(f * 0.8, 0.06), t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.48, t + 0.068);
      gain.gain.setValueAtTime(0.135, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.082);
      osc.connect(gain);
      this.connectToBus(gain, this.heroBus, (i % 2 === 0 ? -1 : 1) * 0.2, 0.34);
      osc.start(t);
      osc.stop(t + 0.09);
    });

    const bellT = now + 0.18;
    const bell = ctx.createOscillator();
    const bGain = ctx.createGain();
    bell.type = 'triangle';
    bell.frequency.setValueAtTime(880, bellT);
    bGain.gain.setValueAtTime(0.16, bellT);
    bGain.gain.exponentialRampToValueAtTime(0.001, bellT + 0.38);
    bell.connect(bGain);
    this.connectToBus(bGain, this.heroBus, 0, 0.38);
    bell.start(bellT);
    bell.stop(bellT + 0.4);

    this.vibrate(20);
  }

  soupSplash() {
    this.soupPlop();
  }

  // 20. Elastic cartoon spring modulated by 18Hz vibrato LFO
  jellyBoing(intensity = 0.75) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const v = this.clamp(intensity, 0.35, 1);

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.randPitch(180, 0.05), now);
    osc.frequency.exponentialRampToValueAtTime(490, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(245, now + 0.34);

    lfo.frequency.value = 18;
    lfoGain.gain.value = 40 * v;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.22 * v, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    this.connectToBus(gain, this.foleyBus, 0, 0.22);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.36);
    lfo.stop(now + 0.36);
    this.vibrate(14);
  }

  // 21. Fast sizzling fuse hiss rising 2800Hz -> 4800Hz, 120ms
  bombFuse() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.whiteNoiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2800, now);
    filter.frequency.exponentialRampToValueAtTime(4800, now + 0.12);
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    src.connect(filter);
    filter.connect(gain);
    this.connectToBus(gain, this.foleyBus, 0, 0.18);
    src.start(now, Math.random() * 0.3, 0.14);
  }

  bombFuseHiss() {
    this.bombFuse();
  }

  // 22. Huge driven sub-bass punch + roaring lowpass noise + 3 falling debris ticks (heroBus + duck)
  bombBoom() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.whiteNoiseBuffer) return;
    this.duckFoley(360, 0.24);

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.48);
    oGain.gain.setValueAtTime(0.68, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(oGain);
    this.connectToBus(oGain, this.punchBus, 0, 0.26);
    osc.start(now);
    osc.stop(now + 0.52);

    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(130, now + 0.54);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.5, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    src.connect(filter);
    filter.connect(nGain);
    this.connectToBus(nGain, this.punchBus, 0, 0.38);
    src.start(now, Math.random() * 0.2, 0.58);

    [0.16, 0.23, 0.31].forEach((off, i) => {
      const t = now + off;
      const tick = ctx.createOscillator();
      const tGain = ctx.createGain();
      tick.type = 'triangle';
      const base = this.randPitch(245 + i * 80, 0.14);
      tick.frequency.setValueAtTime(base, t);
      tick.frequency.exponentialRampToValueAtTime(base * 0.48, t + 0.036);
      tGain.gain.setValueAtTime(0.088 - i * 0.016, t);
      tGain.gain.exponentialRampToValueAtTime(0.001, t + 0.042);
      tick.connect(tGain);
      this.connectToBus(tGain, this.foleyBus, (i - 1) * 0.28, 0.25);
      tick.start(t);
      tick.stop(t + 0.046);
    });

    this.vibrate([45, 25, 65]);
  }

  // 23. Rich marimba/kalimba harmonic chord ladder across pentatonic/major scale (heroBus + reverb)
  comboNote(chainCount = 2) {
    if (this.isMuted() || chainCount < 2) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('comboNote', 0.05)) return;
    const now = ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
    const idx = this.clamp(chainCount - 2, 0, scale.length - 1);
    const root = scale[idx];

    const playMarimbaTone = (freq, startTime, amp, decay, pan = 0) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const oGain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(amp, startTime + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + decay);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, startTime);
      oGain.gain.setValueAtTime(0.001, startTime);
      oGain.gain.linearRampToValueAtTime(amp * 0.36, startTime + 0.004);
      oGain.gain.exponentialRampToValueAtTime(0.001, startTime + decay * 0.52);

      osc.connect(gain);
      overtone.connect(oGain);
      this.connectToBus(gain, this.heroBus, pan, 0.36);
      this.connectToBus(oGain, this.heroBus, pan, 0.3);

      osc.start(startTime);
      overtone.start(startTime);
      osc.stop(startTime + decay + 0.02);
      overtone.stop(startTime + decay * 0.55 + 0.02);
    };

    if (chainCount === 2) {
      playMarimbaTone(root, now, 0.19, 0.32, 0);
    } else if (chainCount === 3) {
      playMarimbaTone(root, now, 0.165, 0.34, -0.16);
      playMarimbaTone(root * 1.2599, now + 0.018, 0.145, 0.34, 0.16);
    } else {
      playMarimbaTone(root, now, 0.15, 0.38, -0.24);
      playMarimbaTone(root * 1.2599, now + 0.018, 0.13, 0.38, 0);
      playMarimbaTone(root * 1.4983, now + 0.036, 0.125, 0.4, 0.24);
    }
  }

  comboPop(combo = 2) {
    this.comboNote(combo);
  }

  // ==================== E. UI, REWARDS & CELEBRATION SFX (heroBus + reverb) ====================
  // 24. Glossy bubble-pop click
  uiClick() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.052);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.058);
    osc.connect(gain);
    this.connectToBus(gain, this.heroBus, 0, 0.14);
    osc.start(now);
    osc.stop(now + 0.062);
  }

  // 25. Subtle lighter swish-tick
  tabSwitch() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.038);
    gain.gain.setValueAtTime(0.095, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
    osc.connect(gain);
    this.connectToBus(gain, this.heroBus, 0, 0.14);
    osc.start(now);
    osc.stop(now + 0.046);
  }

  tabTick() {
    this.tabSwitch();
  }

  // 26. Bright dual-tone chime (A5 -> E6), pitch shifted up per consecutive coin
  coinPickup(chainIndex = 0) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const shift = Math.pow(1.06, this.clamp(chainIndex, 0, 6));
    const notes = [880 * shift, 1318.5 * shift];
    notes.forEach((n, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n, t);
      gain.gain.setValueAtTime(0.17, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      this.connectToBus(gain, this.heroBus, idx === 0 ? -0.1 : 0.1, 0.36);
      osc.start(t);
      osc.stop(t + 0.28);
    });
    this.vibrate(14);
  }

  // 27. Ultra-short crisp light tick for Win modal coin roll-up
  coinTick() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('coinTick', 0.042)) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.randPitch(1150, 0.04), now);
    gain.gain.setValueAtTime(0.062, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
    osc.connect(gain);
    this.connectToBus(gain, this.heroBus, 0, 0.16);
    osc.start(now);
    osc.stop(now + 0.028);
  }

  // 28. Ascending sparkle bell (E5, G5, C6 + soft octave shimmer overtone)
  starPop(index = 0) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [659.25, 783.99, 1046.5];
    const f = freqs[this.clamp(index, 0, 2)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.05, now + 0.09);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    this.connectToBus(gain, this.heroBus, (index - 1) * 0.2, 0.42);
    osc.start(now);
    osc.stop(now + 0.32);

    const shim = ctx.createOscillator();
    const sGain = ctx.createGain();
    shim.type = 'triangle';
    shim.frequency.setValueAtTime(f * 2, now);
    sGain.gain.setValueAtTime(0.068, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    shim.connect(sGain);
    this.connectToBus(sGain, this.heroBus, (index - 1) * 0.2, 0.36);
    shim.start(now);
    shim.stop(now + 0.28);
  }

  // 29. Bouncy upbeat major arpeggio (C5 -> E5 -> G5 -> C6) + boss brass chord & confetti pop
  winFanfare(isBoss = false) {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = isBoss ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      const t = now + idx * 0.082;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n, t);
      gain.gain.setValueAtTime(isBoss ? 0.21 : 0.19, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (isBoss ? 0.54 : 0.42));
      osc.connect(gain);
      this.connectToBus(gain, this.heroBus, (idx - 1.5) * 0.12, 0.38);
      osc.start(t);
      osc.stop(t + (isBoss ? 0.56 : 0.44));
    });

    if (isBoss) {
      const chordT = now + 0.32;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2200;
      this.connectToBus(filter, this.heroBus, 0, 0.34);

      [261.63, 329.63, 392.0, 523.25].forEach((f) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, chordT);
        gain.gain.setValueAtTime(0.06, chordT);
        gain.gain.exponentialRampToValueAtTime(0.001, chordT + 0.58);
        osc.connect(gain);
        gain.connect(filter);
        osc.start(chordT);
        osc.stop(chordT + 0.6);
      });

      if (this.whiteNoiseBuffer) {
        const pop = ctx.createBufferSource();
        pop.buffer = this.whiteNoiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1450, chordT);
        bp.Q.value = 1.1;
        const pGain = ctx.createGain();
        pGain.gain.setValueAtTime(0.22, chordT);
        pGain.gain.exponentialRampToValueAtTime(0.001, chordT + 0.13);
        pop.connect(bp);
        bp.connect(pGain);
        this.connectToBus(pGain, this.heroBus, 0, 0.3);
        pop.start(chordT, Math.random() * 0.2, 0.15);
      }
      this.vibrate([30, 20, 40, 20, 65]);
    } else {
      this.vibrate([25, 20, 45]);
    }
  }

  bossFanfare() {
    this.winFanfare(true);
  }

  perfectChime() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1046.5, 1318.5, 1567.98].forEach((n, i) => {
      const t = now + i * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n, t);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      this.connectToBus(gain, this.heroBus, (i - 1) * 0.2, 0.42);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  // 30. Playful short wah-wah descending trombone (Eb4 -> D4 -> Db4 -> C4)
  failTrombone() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 311.13, t: 0, d: 0.22 },
      { f: 293.66, t: 0.22, d: 0.22 },
      { f: 277.18, t: 0.44, d: 0.22 },
      { f: 261.63, t: 0.66, d: 0.44 },
    ];
    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      if (n.t >= 0.6) {
        osc.frequency.linearRampToValueAtTime(n.f * 0.9, now + n.t + n.d);
      }
      filter.type = 'lowpass';
      filter.frequency.value = 980;
      gain.gain.setValueAtTime(0.125, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(filter);
      filter.connect(gain);
      this.connectToBus(gain, this.heroBus, 0, 0.28);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    });
  }

  // 31. Magical ascending harp/glissando chord (C5, E5, G5, B5, D6, G6)
  unlockSparkle() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.048;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      this.connectToBus(gain, this.heroBus, (idx - 2.5) * 0.1, 0.44);
      osc.start(t);
      osc.stop(t + 0.48);
    });
    this.vibrate([15, 18, 25]);
  }

  // ==================== F. SMART SHAPE, DUAL-FORMANT VOICES & SLOW-MO KILL CAM ====================
  // Crisp magnetic chime when a closed loop snaps into a machined rolling ball (heroBus + reverb)
  circleSnap() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('circleSnap', 0.08)) return;
    const now = ctx.currentTime;
    const p = this.randPitch(1, 0.04);

    const snap = ctx.createOscillator();
    const sGain = ctx.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(420 * p, now);
    snap.frequency.exponentialRampToValueAtTime(1020 * p, now + 0.055);
    sGain.gain.setValueAtTime(0.001, now);
    sGain.gain.linearRampToValueAtTime(0.19, now + 0.006);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    snap.connect(sGain);
    this.connectToBus(sGain, this.heroBus, 0, 0.25);
    snap.start(now);
    snap.stop(now + 0.095);

    [784, 1174.66].forEach((f, idx) => {
      const t = now + 0.024 + idx * 0.032;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * p, t);
      gain.gain.setValueAtTime(0.135 - idx * 0.025, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      this.connectToBus(gain, this.heroBus, idx === 0 ? -0.14 : 0.14, 0.4);
      osc.start(t);
      osc.stop(t + 0.3);
    });

    this.vibrate(14);
  }

  // Tactile locked-hazard buzz for No-Draw Zones
  noDrawBuzz() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('noDrawBuzz', 0.12)) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.linearRampToValueAtTime(92, now + 0.12);
    filter.type = 'lowpass';
    filter.frequency.value = 480;
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.125);
    osc.connect(filter);
    filter.connect(gain);
    this.connectToBus(gain, this.heroBus, 0, 0.16);
    osc.start(now);
    osc.stop(now + 0.135);
    this.vibrate([18, 12, 18]);
  }

  // Dual-formant expressive cartoon voice helper
  playFormantVoice(now, type, base, f1, f2, dur, peakGain, vibrato = false) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type === 'tomato' ? 'sawtooth' : 'triangle';

    if (vibrato) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 30;
      lfoGain.gain.value = 26;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + dur + 0.02);
    }

    const variant = Math.random();
    if (type === 'tomato') {
      if (variant < 0.5) {
        osc.frequency.setValueAtTime(base * 1.18, now);
        osc.frequency.setValueAtTime(base * 0.86, now + dur * 0.42);
        osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + dur);
      } else {
        osc.frequency.setValueAtTime(base * 0.9, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.3, now + dur * 0.36);
        osc.frequency.exponentialRampToValueAtTime(base * 0.95, now + dur);
      }
    } else if (type === 'onion') {
      if (variant < 0.5) {
        osc.frequency.setValueAtTime(base * 0.92, now);
        osc.frequency.exponentialRampToValueAtTime(Math.min(1360, base * 1.34), now + dur * 0.8);
      } else {
        osc.frequency.setValueAtTime(base * 1.1, now);
        osc.frequency.exponentialRampToValueAtTime(base * 0.86, now + dur * 0.48);
        osc.frequency.exponentialRampToValueAtTime(base * 1.2, now + dur);
      }
    } else {
      if (variant < 0.5) {
        osc.frequency.setValueAtTime(base * 1.2, now);
        osc.frequency.exponentialRampToValueAtTime(base * 0.82, now + dur);
      } else {
        osc.frequency.setValueAtTime(base * 0.9, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.26, now + dur * 0.38);
        osc.frequency.exponentialRampToValueAtTime(base * 0.86, now + dur);
      }
    }

    // Two parallel bandpass vowel formants -> warm organic cartoon timbre
    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.frequency.value = f1;
    bp1.Q.value = 3.2;

    const bp2 = ctx.createBiquadFilter();
    bp2.type = 'bandpass';
    bp2.frequency.value = f2;
    bp2.Q.value = 3.8;

    const g1 = ctx.createGain();
    g1.gain.value = 0.72;
    const g2 = ctx.createGain();
    g2.gain.value = 0.42;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(bp1);
    osc.connect(bp2);
    bp1.connect(g1);
    bp2.connect(g2);
    g1.connect(env);
    g2.connect(env);
    this.connectToBus(env, this.heroBus, 0, 0.24);

    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  // Per-character panic voice beep with 520ms cooldown per veggie type
  veggiePanicBeep(veggieType = 'tomato') {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    const type = veggieType === 'onion' || veggieType === 'chili' ? veggieType : 'tomato';
    if (!ctx || !this.canPlay(`panicBeep_${type}`, 0.52)) return;
    const now = ctx.currentTime;

    if (type === 'onion') {
      // Higher slightly nasal squeak (860-1180Hz)
      const base = this.randRange(860, 1180);
      this.playFormantVoice(now, 'onion', base, 1450, 2650, 0.11, 0.11, false);
    } else if (type === 'chili') {
      // Sharp feisty punchy voice (720-980Hz) with vibrato
      const base = this.randRange(720, 980);
      this.playFormantVoice(now, 'chili', base, 1180, 2250, 0.125, 0.125, true);
    } else {
      // Cute warm bouncy tomato voice (560-740Hz)
      const base = this.randRange(560, 740);
      this.playFormantVoice(now, 'tomato', base, 900, 1650, 0.135, 0.12, false);
    }
  }

  // Slow-Mo Final Hit Kill Cam: stereo time-warp sweep + driven sub boom + warm foley lowpass + sparkle chord
  slowMoFinalHit() {
    if (this.isMuted()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlay('finalHit', 0.25)) return;
    const now = ctx.currentTime;

    // Duck foley & apply temporary lowpass warmth during the slow-mo window
    this.duckFoley(580, 0.22);
    if (this.foleyFilter) {
      const f = this.foleyFilter.frequency;
      try {
        f.cancelScheduledValues(now);
        f.setValueAtTime(Math.max(400, f.value), now);
        f.exponentialRampToValueAtTime(860, now + 0.11);
        f.exponentialRampToValueAtTime(20000, now + 0.64);
      } catch {
        f.setTargetAtTime(900, now, 0.05);
        f.setTargetAtTime(20000, now + 0.36, 0.12);
      }
    }

    // 1. Time-warp whoosh-down (lowpass noise 2400Hz -> 220Hz over 210ms)
    if (this.pinkNoiseBuffer) {
      const warpSrc = ctx.createBufferSource();
      warpSrc.buffer = this.pinkNoiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 1.6;
      lp.frequency.setValueAtTime(2400, now);
      lp.frequency.exponentialRampToValueAtTime(220, now + 0.21);
      const wGain = ctx.createGain();
      wGain.gain.setValueAtTime(0.001, now);
      wGain.gain.linearRampToValueAtTime(0.38, now + 0.02);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      warpSrc.connect(lp);
      lp.connect(wGain);
      this.connectToBus(wGain, this.heroBus, 0, 0.38);
      warpSrc.start(now, Math.random() * 0.3, 0.24);
    }

    // 2. Driven cinematic sub-bass punch (168Hz -> 30Hz, 450ms)
    const sub = ctx.createOscillator();
    const sGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(168, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.45);
    sGain.gain.setValueAtTime(0.46, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    sub.connect(sGain);
    this.connectToBus(sGain, this.punchBus, 0, 0.24);
    sub.start(now);
    sub.stop(now + 0.5);

    // 3. Celebratory shimmering sparkle chord (C6 + E6 + G6 + C7)
    const chord = [
      { f: 1046.5, off: 0.06, pan: -0.26, g: 0.13 },
      { f: 1318.5, off: 0.09, pan: -0.06, g: 0.12 },
      { f: 1567.98, off: 0.12, pan: 0.14, g: 0.11 },
      { f: 2093.0, off: 0.15, pan: 0.28, g: 0.075 },
    ];
    chord.forEach((n) => {
      const t = now + n.off;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(n.g, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      osc.connect(gain);
      this.connectToBus(gain, this.heroBus, n.pan, 0.46);
      osc.start(t);
      osc.stop(t + 0.5);
    });

    this.vibrate([32, 18, 45]);
  }
}

export const audio = new AudioEngine();
