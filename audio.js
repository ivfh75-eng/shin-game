(() => {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.volume = 0.75;
      this.musicEnabled = true;
      this.musicVolume = 0.42;
      this.noiseBuf = null;

      this.musicMode = 'off';
      this.musicTimer = null;
      this.musicStep = 0;
      this.musicMaster = null;

      this.chargeOsc = null;
      this.chargeOsc2 = null;
      this.chargeGain = null;
      this.isCharging = false;

      const unlock = () => this.ensure();
      window.addEventListener('touchstart', unlock, { passive: true, once: true });
      window.addEventListener('mousedown', unlock, { passive: true, once: true });
      window.addEventListener('keydown', unlock, { passive: true, once: true });
    }

    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.buildNoise();
        this.musicMaster = this.ctx.createGain();
        this.musicMaster.gain.value = this.musicEnabled ? this.musicVolume * 0.55 : 0;
        this.musicMaster.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    buildNoise() {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 1.2);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }

    setEnabled(val) {
      this.enabled = !!val;
      if (!this.enabled) this.setCharging(false);
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, val));
    }

    setMusicEnabled(val) {
      this.musicEnabled = !!val;
      this.updateMusicGain();
    }

    setMusicVolume(val) {
      this.musicVolume = Math.max(0, Math.min(1, val));
      this.updateMusicGain();
    }

    updateMusicGain() {
      if (!this.ctx || !this.musicMaster) return;
      const t = this.ctx.currentTime;
      const tgt = (this.musicEnabled && this.musicMode !== 'off') ? this.musicVolume * 0.55 : 0.0001;
      this.musicMaster.gain.cancelScheduledValues(t);
      this.musicMaster.gain.setTargetAtTime(tgt, t, 0.25);
    }

    // ==================== БАЗОВЫЕ ГЕНЕРАТОРЫ SFX ====================
    playNoise({ dur = 0.1, filter = 'bandpass', freq = 900, freqEnd = null, q = 1.5, gain = 0.25, delay = 0 }) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.noiseBuf) return;
      const t = ctx.currentTime + delay;

      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;

      const flt = ctx.createBiquadFilter();
      flt.type = filter;
      flt.Q.value = q;
      flt.frequency.setValueAtTime(freq, t);
      if (freqEnd !== null) flt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);

      const g = ctx.createGain();
      const peak = gain * this.volume;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + Math.min(0.014, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(flt);
      flt.connect(g);
      g.connect(ctx.destination);
      src.start(t, Math.random() * 0.4, dur + 0.02);
    }

    playTone({ type = 'sine', freq = 300, freqEnd = 150, dur = 0.12, gain = 0.2, delay = 0 }) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime + delay;

      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t + dur);

      const g = ctx.createGain();
      const peak = gain * this.volume;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    playClick() {
      this.playTone({ type: 'triangle', freq: 560, freqEnd: 290, dur: 0.052, gain: 0.17 });
    }

    playLockToggle(on) {
      this.playTone({ type: 'triangle', freq: on ? 620 : 420, freqEnd: on ? 920 : 280, dur: 0.065, gain: 0.18 });
    }

    playSkillLearn() {
      this.playTone({ type: 'triangle', freq: 392, freqEnd: 396, dur: 0.22, gain: 0.19, delay: 0 });
      this.playTone({ type: 'triangle', freq: 523.25, freqEnd: 526, dur: 0.26, gain: 0.21, delay: 0.06 });
      this.playTone({ type: 'sine', freq: 783.99, freqEnd: 790, dur: 0.36, gain: 0.24, delay: 0.12 });
    }

    playStep(isRunning, surface = 'stone') {
      const mul = isRunning ? 1.18 : 0.72;
      if (surface === 'wood') {
        this.playTone({ type: 'triangle', freq: 145 + Math.random() * 25, freqEnd: 68, dur: 0.065, gain: 0.21 * mul });
        this.playNoise({ dur: 0.045, filter: 'bandpass', freq: 720, q: 2.2, gain: 0.11 * mul });
      } else if (surface === 'grass') {
        this.playNoise({ dur: 0.068, filter: 'highpass', freq: 1450, freqEnd: 920, q: 0.9, gain: 0.13 * mul });
        this.playTone({ type: 'sine', freq: 95, freqEnd: 46, dur: 0.05, gain: 0.09 * mul });
      } else if (surface === 'water') {
        this.playNoise({ dur: 0.09, filter: 'bandpass', freq: 1650, freqEnd: 780, q: 1.8, gain: 0.16 * mul });
        this.playTone({ type: 'sine', freq: 380, freqEnd: 190, dur: 0.06, gain: 0.07 * mul });
      } else {
        this.playTone({ type: 'triangle', freq: 175 + Math.random() * 30, freqEnd: 75, dur: 0.048, gain: 0.16 * mul });
        this.playNoise({ dur: 0.045, filter: 'bandpass', freq: 1600, q: 1.6, gain: 0.13 * mul });
      }
    }

    playJump() {
      this.playTone({ type: 'sine', freq: 190, freqEnd: 440, dur: 0.14, gain: 0.19 });
      this.playNoise({ dur: 0.11, filter: 'bandpass', freq: 640, freqEnd: 1700, q: 1.4, gain: 0.15 });
    }

    playDoubleJump() {
      this.playNoise({ dur: 0.20, filter: 'bandpass', freq: 1100, freqEnd: 2600, q: 2.0, gain: 0.23 });
      this.playTone({ type: 'triangle', freq: 300, freqEnd: 740, dur: 0.17, gain: 0.18 });
    }

    playLand(hard = false) {
      const m = hard ? 1.35 : 0.85;
      this.playTone({ type: 'sine', freq: hard ? 112 : 98, freqEnd: 38, dur: 0.12, gain: 0.27 * m });
      this.playNoise({ dur: 0.09, filter: 'lowpass', freq: 680, freqEnd: 220, q: 1.0, gain: 0.20 * m });
    }

    playDash() {
      this.playNoise({ dur: 0.17, filter: 'bandpass', freq: 1900, freqEnd: 520, q: 1.2, gain: 0.30 });
      this.playTone({ type: 'triangle', freq: 440, freqEnd: 120, dur: 0.13, gain: 0.18 });
    }

    playBlock() {
      this.playTone({ type: 'triangle', freq: 260, freqEnd: 140, dur: 0.08, gain: 0.18 });
      this.playNoise({ dur: 0.06, filter: 'bandpass', freq: 1300, freqEnd: 700, q: 2.2, gain: 0.12 });
    }

    playAttack(step, weaponId = 'none') {
      const isBlade = weaponId !== 'none' && weaponId !== 'bo_staff';
      if (step === 1) {
        this.playNoise({ dur: 0.11, filter: 'bandpass', freq: isBlade ? 2350 : 1450, freqEnd: isBlade ? 760 : 460, q: 1.6, gain: 0.28 });
        this.playTone({ type: 'triangle', freq: isBlade ? 420 : 290, freqEnd: 115, dur: 0.08, gain: 0.16 });
      } else if (step === 2) {
        this.playNoise({ dur: 0.13, filter: 'bandpass', freq: isBlade ? 2600 : 1750, freqEnd: 580, q: 1.7, gain: 0.31 });
        this.playTone({ type: 'triangle', freq: isBlade ? 480 : 340, freqEnd: 125, dur: 0.09, gain: 0.18 });
      } else if (step === 3) {
        this.playNoise({ dur: 0.18, filter: 'bandpass', freq: 2100, freqEnd: 420, q: 1.6, gain: 0.35 });
        this.playTone({ type: 'sawtooth', freq: 260, freqEnd: 95, dur: 0.13, gain: 0.14 });
      } else {
        this.playTone({ type: 'sine', freq: 170, freqEnd: 42, dur: 0.24, gain: 0.36 });
        this.playNoise({ dur: 0.22, filter: 'lowpass', freq: 1800, freqEnd: 260, q: 1.1, gain: 0.34 });
        this.playTone({ type: 'triangle', freq: 440, freqEnd: 150, dur: 0.16, gain: 0.17, delay: 0.02 });
      }
    }

    playSpecial(weaponId = 'none') {
      const isBlade = weaponId !== 'none' && weaponId !== 'bo_staff';
      this.playTone({ type: 'triangle', freq: isBlade ? 340 : 180, freqEnd: isBlade ? 880 : 580, dur: 0.22, gain: 0.28 });
      this.playNoise({ dur: 0.22, filter: 'bandpass', freq: isBlade ? 2400 : 1200, freqEnd: isBlade ? 640 : 2800, q: 1.5, gain: 0.34 });
      this.playTone({ type: 'sine', freq: 140, freqEnd: 52, dur: 0.18, gain: 0.30, delay: 0.04 });
    }

    // ==================== ЗВУКИ ВСЕХ 5 СТИХИЙ И 9 КЛАНОВ ====================
    playSkillCast(ownerName, slotOrder = 1) {
      const heavy = slotOrder >= 2;
      const m = heavy ? 1.18 : 1.0;

      if (ownerName === 'Огонь') {
        this.playNoise({ dur: heavy ? 0.44 : 0.36, filter: 'lowpass', freq: 1650, freqEnd: 240, q: 1.2, gain: 0.36 * m });
        this.playTone({ type: 'sawtooth', freq: 155, freqEnd: 52, dur: 0.30, gain: 0.22 * m });
        if (heavy) this.playNoise({ dur: 0.22, filter: 'bandpass', freq: 1200, freqEnd: 420, q: 1.4, gain: 0.24, delay: 0.10 });
      } else if (ownerName === 'Вода') {
        this.playNoise({ dur: heavy ? 0.48 : 0.30, filter: 'bandpass', freq: 920, freqEnd: 2100, q: 1.6, gain: 0.34 * m });
        this.playTone({ type: 'sine', freq: 240, freqEnd: heavy ? 95 : 420, dur: 0.30, gain: 0.22 * m });
        if (heavy) this.playNoise({ dur: 0.32, filter: 'lowpass', freq: 1200, freqEnd: 280, q: 1.0, gain: 0.28, delay: 0.08 });
      } else if (ownerName === 'Ветер') {
        this.playNoise({ dur: heavy ? 0.45 : 0.26, filter: 'bandpass', freq: 2400, freqEnd: 780, q: 2.2, gain: 0.34 * m });
        this.playTone({ type: 'triangle', freq: 680, freqEnd: 260, dur: 0.24, gain: 0.16 * m });
      } else if (ownerName === 'Земля') {
        this.playTone({ type: 'sine', freq: 118, freqEnd: 36, dur: heavy ? 0.38 : 0.28, gain: 0.42 * m });
        this.playNoise({ dur: heavy ? 0.36 : 0.24, filter: 'lowpass', freq: 620, freqEnd: 140, q: 1.0, gain: 0.35 * m });
        this.playTone({ type: 'triangle', freq: 92, freqEnd: 40, dur: 0.22, gain: 0.24, delay: 0.08 });
      } else if (ownerName === 'Молния') {
        this.playTone({ type: 'sawtooth', freq: 980, freqEnd: 260, dur: 0.18, gain: 0.20 * m });
        this.playNoise({ dur: heavy ? 0.34 : 0.20, filter: 'highpass', freq: 2200, freqEnd: 900, q: 2.0, gain: 0.30 * m });
        this.playTone({ type: 'square', freq: 1420, freqEnd: 440, dur: 0.12, gain: 0.12 * m, delay: 0.05 });
      } else if (ownerName === 'Инузука') {
        this.playTone({ type: 'sawtooth', freq: 195, freqEnd: 78, dur: heavy ? 0.42 : 0.22, gain: 0.24 * m });
        this.playNoise({ dur: heavy ? 0.48 : 0.22, filter: 'bandpass', freq: 1950, freqEnd: 620, q: 1.5, gain: 0.34 * m });
      } else if (ownerName === 'Абураме') {
        this.playTone({ type: 'sawtooth', freq: 310, freqEnd: 365, dur: 0.34, gain: 0.15 * m });
        this.playNoise({ dur: 0.38, filter: 'bandpass', freq: 2600, freqEnd: 1850, q: 3.2, gain: 0.24 * m });
      } else if (ownerName === 'Нара') {
        this.playTone({ type: 'sine', freq: 126, freqEnd: 58, dur: 0.36, gain: 0.30 * m });
        this.playNoise({ dur: 0.30, filter: 'lowpass', freq: 540, freqEnd: 180, q: 1.4, gain: 0.22 * m });
      } else if (ownerName === 'Яманака') {
        this.playTone({ type: 'sine', freq: 620, freqEnd: 980, dur: 0.26, gain: 0.20 * m });
        this.playTone({ type: 'triangle', freq: 920, freqEnd: 480, dur: 0.30, gain: 0.18 * m, delay: 0.06 });
      } else if (ownerName === 'Сарутоби') {
        if (!heavy) {
          this.playNoise({ dur: 0.34, filter: 'bandpass', freq: 980, freqEnd: 320, q: 1.2, gain: 0.30 });
          this.playTone({ type: 'triangle', freq: 180, freqEnd: 75, dur: 0.24, gain: 0.20 });
        } else {
          this.playTone({ type: 'sine', freq: 145, freqEnd: 38, dur: 0.36, gain: 0.42 });
          this.playTone({ type: 'triangle', freq: 520, freqEnd: 180, dur: 0.18, gain: 0.22, delay: 0.06 });
          this.playNoise({ dur: 0.28, filter: 'lowpass', freq: 920, freqEnd: 220, q: 1.0, gain: 0.32, delay: 0.08 });
        }
      } else if (ownerName === 'Хьюга') {
        this.playNoise({ dur: heavy ? 0.52 : 0.22, filter: 'bandpass', freq: 1550, freqEnd: 2600, q: 1.8, gain: 0.32 * m });
        this.playTone({ type: 'sine', freq: heavy ? 320 : 210, freqEnd: heavy ? 680 : 62, dur: heavy ? 0.45 : 0.20, gain: 0.28 * m });
      } else if (ownerName === 'Узумаки') {
        this.playTone({ type: 'triangle', freq: heavy ? 860 : 340, freqEnd: heavy ? 420 : 680, dur: 0.30, gain: 0.24 * m });
        if (heavy) {
          this.playTone({ type: 'triangle', freq: 1180, freqEnd: 760, dur: 0.22, gain: 0.18, delay: 0.07 });
          this.playNoise({ dur: 0.28, filter: 'highpass', freq: 2400, freqEnd: 1400, q: 2.2, gain: 0.22 });
        } else {
          this.playNoise({ dur: 0.28, filter: 'bandpass', freq: 1300, freqEnd: 600, q: 1.4, gain: 0.26 });
        }
      } else if (ownerName === 'Учиха') {
        if (!heavy) {
          this.playTone({ type: 'triangle', freq: 1240, freqEnd: 520, dur: 0.14, gain: 0.20 });
          this.playNoise({ dur: 0.20, filter: 'highpass', freq: 2200, freqEnd: 1100, q: 1.8, gain: 0.26 });
        } else {
          this.playTone({ type: 'sawtooth', freq: 480, freqEnd: 210, dur: 0.22, gain: 0.22 });
          this.playTone({ type: 'sawtooth', freq: 540, freqEnd: 240, dur: 0.20, gain: 0.18, delay: 0.10 });
          this.playNoise({ dur: 0.36, filter: 'bandpass', freq: 1250, freqEnd: 480, q: 1.8, gain: 0.28 });
        }
      } else if (ownerName === 'Акимичи') {
        this.playTone({ type: 'sine', freq: 135, freqEnd: 34, dur: heavy ? 0.45 : 0.32, gain: 0.44 * m });
        this.playNoise({ dur: heavy ? 0.50 : 0.26, filter: 'lowpass', freq: 760, freqEnd: 160, q: 1.0, gain: 0.36 * m });
      } else {
        this.playNoise({ dur: 0.26, filter: 'bandpass', freq: 1400, freqEnd: 500, q: 1.4, gain: 0.28 });
        this.playTone({ type: 'triangle', freq: 360, freqEnd: 140, dur: 0.22, gain: 0.22 });
      }
    }

    playModeActivate(stage = 1) {
      const p = 1 + (stage - 1) * 0.12;
      this.playTone({ type: 'sine', freq: 110 * p, freqEnd: 55, dur: 0.38, gain: 0.36 });
      this.playTone({ type: 'triangle', freq: 220 * p, freqEnd: 520 * p, dur: 0.32, gain: 0.22, delay: 0.04 });
      this.playNoise({ dur: 0.35, filter: 'bandpass', freq: 720, freqEnd: 2400, q: 1.4, gain: 0.28, delay: 0.03 });
    }

    playModeDeactivate() {
      this.playTone({ type: 'sine', freq: 340, freqEnd: 110, dur: 0.24, gain: 0.22 });
      this.playNoise({ dur: 0.18, filter: 'lowpass', freq: 1200, freqEnd: 240, q: 1.0, gain: 0.16 });
    }

    playModeSkill(slot = 1) {
      if (slot === 1) {
        this.playTone({ type: 'sawtooth', freq: 240, freqEnd: 720, dur: 0.24, gain: 0.20 });
        this.playNoise({ dur: 0.26, filter: 'bandpass', freq: 1500, freqEnd: 460, q: 1.4, gain: 0.32 });
      } else {
        this.playTone({ type: 'triangle', freq: 520, freqEnd: 180, dur: 0.26, gain: 0.24 });
        this.playTone({ type: 'sine', freq: 160, freqEnd: 48, dur: 0.28, gain: 0.34, delay: 0.05 });
        this.playNoise({ dur: 0.24, filter: 'lowpass', freq: 1900, freqEnd: 320, q: 1.1, gain: 0.30 });
      }
    }

    playDummyHit(heavy = false) {
      const m = heavy ? 1.35 : 1.0;
      this.playTone({ type: 'triangle', freq: heavy ? 185 : 220, freqEnd: 72, dur: 0.11, gain: 0.30 * m });
      this.playNoise({ dur: 0.08, filter: 'bandpass', freq: 920, freqEnd: 340, q: 2.0, gain: 0.24 * m });
    }

    playLevelUp() {
      const notes = [440, 523.25, 659.25, 880];
      notes.forEach((f, idx) => {
        this.playTone({ type: 'triangle', freq: f, freqEnd: f * 1.005, dur: 0.38, gain: 0.20, delay: idx * 0.075 });
      });
    }

    playTick(pitch = 1) {
      this.playTone({ type: 'triangle', freq: 720 * pitch, freqEnd: 520 * pitch, dur: 0.035, gain: 0.15 });
    }

    playReveal() {
      this.playTone({ type: 'triangle', freq: 440, freqEnd: 442, dur: 0.32, gain: 0.20, delay: 0 });
      this.playTone({ type: 'triangle', freq: 587, freqEnd: 590, dur: 0.36, gain: 0.20, delay: 0.07 });
      this.playTone({ type: 'sine', freq: 880, freqEnd: 884, dur: 0.45, gain: 0.24, delay: 0.14 });
    }

    setCharging(active) {
      const want = !!active && this.enabled;
      if (want === this.isCharging) return;
      this.isCharging = want;

      const ctx = this.ctx;
      if (!ctx) {
        if (!want) return;
        if (!this.ensure()) return;
      }
      const c = this.ctx;
      const t = c.currentTime;

      if (want) {
        this.chargeGain = c.createGain();
        this.chargeGain.gain.setValueAtTime(0.0001, t);
        this.chargeGain.gain.linearRampToValueAtTime(0.14 * this.volume, t + 0.18);
        this.chargeGain.connect(c.destination);

        this.chargeOsc = c.createOscillator();
        this.chargeOsc.type = 'sine';
        this.chargeOsc.frequency.setValueAtTime(146, t);
        this.chargeOsc.frequency.linearRampToValueAtTime(220, t + 0.6);

        this.chargeOsc2 = c.createOscillator();
        this.chargeOsc2.type = 'triangle';
        this.chargeOsc2.frequency.setValueAtTime(292, t);
        this.chargeOsc2.frequency.linearRampToValueAtTime(440, t + 0.6);

        const flt = c.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = 680;

        this.chargeOsc.connect(flt);
        this.chargeOsc2.connect(flt);
        flt.connect(this.chargeGain);
        this.chargeOsc.start(t);
        this.chargeOsc2.start(t);
      } else {
        if (this.chargeGain) {
          this.chargeGain.gain.cancelScheduledValues(t);
          this.chargeGain.gain.setTargetAtTime(0.0001, t, 0.06);
        }
        const o1 = this.chargeOsc, o2 = this.chargeOsc2;
        this.chargeOsc = null; this.chargeOsc2 = null; this.chargeGain = null;
        setTimeout(() => {
          try { if (o1) o1.stop(); if (o2) o2.stop(); } catch (_) {}
        }, 220);
      }
    }

    // ==================== ДИНАМИЧЕСКАЯ ЯПОНСКАЯ МУЗЫКА ====================
    setMusicState(mode) {
      if (this.musicMode === mode) return;
      this.musicMode = mode;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.updateMusicGain();
      if (mode === 'off') return;

      const tickMs = mode === 'battle' ? 235 : 540;
      this.musicStep = 0;
      this.musicTimer = setInterval(() => this.stepMusic(), tickMs);
    }

    playKotoNote(freq, dur, vol) {
      if (!this.ctx || !this.musicMaster) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(freq * 4.2, t);
      flt.frequency.exponentialRampToValueAtTime(freq * 1.1, t + dur);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(flt);
      flt.connect(g);
      g.connect(this.musicMaster);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    }

    playFluteNote(freq, dur, vol) {
      if (!this.ctx || !this.musicMaster) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.985, t);
      osc.frequency.linearRampToValueAtTime(freq, t + 0.25);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(g);
      g.connect(this.musicMaster);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    }

    playTaiko(accent = false) {
      if (!this.ctx || !this.musicMaster) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(accent ? 132 : 96, t);
      osc.frequency.exponentialRampToValueAtTime(46, t + 0.20);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(accent ? 0.42 : 0.26, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

      osc.connect(g);
      g.connect(this.musicMaster);
      osc.start(t);
      osc.stop(t + 0.26);
    }

    stepMusic() {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const s = this.musicStep++;

      if (this.musicMode === 'calm') {
        const calmScale = [329.63, 392.00, 440.00, 493.88, 587.33, 659.25];
        const kotoPattern = [0, -1, 2, 3, -1, 4, 2, -1, 1, -1, 3, 2, 0, -1, 5, 3];
        const bassNotes = [164.81, 196.00, 146.83, 164.81];

        const noteIdx = kotoPattern[s % kotoPattern.length];
        if (noteIdx >= 0) this.playKotoNote(calmScale[noteIdx], 1.35, 0.22);
        if (s % 4 === 0) {
          const bFreq = bassNotes[Math.floor(s / 4) % bassNotes.length];
          this.playKotoNote(bFreq, 2.2, 0.16);
        }
        if (s % 8 === 2) {
          const fIdx = [3, 5, 4, 2][Math.floor(s / 8) % 4];
          this.playFluteNote(calmScale[fIdx], 2.4, 0.14);
        }
      } else if (this.musicMode === 'battle') {
        const battleScale = [293.66, 311.13, 392.00, 440.00, 523.25, 587.33, 622.25];
        const riff = [0, 3, 2, 3, 5, 3, 4, 2, 0, 3, 6, 5, 3, 2, 1, 0];

        const beat = s % 8;
        if (beat === 0 || beat === 3 || beat === 6) this.playTaiko(beat === 0);
        if (beat === 4) this.playTaiko(false);

        const rIdx = riff[s % riff.length];
        this.playKotoNote(battleScale[rIdx], 0.34, 0.26);

        if (s % 8 === 0 || s % 8 === 5) {
          this.playFluteNote(battleScale[rIdx] * 2, 0.65, 0.11);
        }
      }
    }
  }

  window.SFX = new SoundEngine();
})();
