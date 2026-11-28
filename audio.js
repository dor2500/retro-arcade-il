// Lightweight Web Audio API 8-bit chiptune sound effects (no external files required)
class RetroAudio {
  constructor() {
    this.enabled = localStorage.getItem('retro_sound') !== 'off';
    this.ctx = null;
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('retro_sound', this.enabled ? 'on' : 'off');
    if (this.enabled) this.play('blip');
    return this.enabled;
  }

  tone(freq, duration = 0.08, type = 'square', volume = 0.08, slideTo = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  play(name) {
    if (!this.enabled) return;
    switch (name) {
      case 'blip':
        this.tone(660, 0.05, 'square', 0.06);
        break;
      case 'eat':
        this.tone(520, 0.06, 'square', 0.07, 880);
        break;
      case 'shoot':
        this.tone(900, 0.09, 'sawtooth', 0.06, 220);
        break;
      case 'hit':
        this.tone(180, 0.12, 'sawtooth', 0.09, 60);
        break;
      case 'power':
        this.tone(440, 0.08, 'triangle', 0.08, 880);
        setTimeout(() => this.tone(880, 0.12, 'triangle', 0.08, 1320), 80);
        break;
      case 'clear':
        this.tone(523, 0.07, 'square', 0.07);
        setTimeout(() => this.tone(659, 0.07, 'square', 0.07), 70);
        setTimeout(() => this.tone(784, 0.12, 'square', 0.08), 140);
        break;
      case 'win':
        [523, 659, 784, 1046].forEach((f, i) => {
          setTimeout(() => this.tone(f, 0.14, 'square', 0.08), i * 100);
        });
        break;
      case 'gameover':
        [392, 349, 311, 261].forEach((f, i) => {
          setTimeout(() => this.tone(f, 0.18, 'sawtooth', 0.08), i * 130);
        });
        break;
    }
  }
}

export const sfx = new RetroAudio();
