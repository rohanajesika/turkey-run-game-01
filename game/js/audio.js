// audio.js — every sound in Gobble Run is synthesized with WebAudio.
// No audio files: a tiny oscillator/noise synth gives the turkey its gobble,
// the farmer his grunt, plus pickup chimes, oven whooshes and hurt squawks.
// Sound starts on the first user gesture, as browsers require.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicTimer = 0;
    this.musicStep = 0;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  tone(freqA, freqB, seconds, type = "square", volume = 1, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  noise(seconds, volume = 0.7, delay = 0, low = 400, high = 2400) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, (seconds * this.ctx.sampleRate) | 0);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(low, t0);
    filter.frequency.exponentialRampToValueAtTime(high, t0 + seconds);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  gobble() { // the turkey's proud wobble: three fast descending blips
    for (let i = 0; i < 3; i++) this.tone(620 - i * 60, 300, 0.09, "sawtooth", 0.5, i * 0.085);
  }

  squawk() { // hurt: a harsh rising screech
    this.tone(300, 980, 0.18, "sawtooth", 0.8);
    this.noise(0.15, 0.5, 0, 900, 3000);
  }

  grunt() { // the farmer spots the turkey
    this.tone(140, 90, 0.22, "square", 0.9);
    this.tone(120, 80, 0.25, "square", 0.7, 0.16);
  }

  chime() { // corn pickup
    this.tone(880, 880, 0.07, "triangle", 0.7);
    this.tone(1320, 1320, 0.12, "triangle", 0.6, 0.06);
  }

  pumpkin() { // bigger pickup, warmer arpeggio
    this.tone(523, 523, 0.09, "triangle", 0.7);
    this.tone(659, 659, 0.09, "triangle", 0.7, 0.08);
    this.tone(784, 784, 0.16, "triangle", 0.7, 0.16);
  }

  whoosh() { // oven flame burst
    this.noise(0.4, 0.8, 0, 300, 1800);
  }

  dashSound() {
    this.noise(0.16, 0.45, 0, 1200, 500);
  }

  caughtJingle() {
    const notes = [392, 370, 349, 311];
    notes.forEach((f, i) => this.tone(f, f, 0.28, "triangle", 0.8, i * 0.24));
  }

  escapedJingle() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((f, i) => this.tone(f, f, 0.16, "triangle", 0.8, i * 0.13));
  }

  // A slow, cheerful two-bar loop while a run is on: plucked triangle notes.
  updateMusic(dt, playing) {
    if (!this.ctx || !playing) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    const bass = [131, 131, 175, 196, 131, 131, 220, 196];
    const lead = [262, 330, 392, 330, 262, 330, 494, 392];
    const i = this.musicStep % 8;
    this.tone(bass[i], bass[i], 0.22, "triangle", 0.5);
    if (this.musicStep % 2 === 0) this.tone(lead[i], lead[i], 0.18, "triangle", 0.28);
    this.musicStep++;
    this.musicTimer = 0.24;
  }
}
