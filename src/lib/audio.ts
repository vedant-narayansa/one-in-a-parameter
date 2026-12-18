export class Sound {
  private ctx?: AudioContext;
  private gain?: GainNode;
  muted = false;
  volume = .45;
  init() {
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext();
        this.gain = this.ctx.createGain();
        this.gain.connect(this.ctx.destination);
        this.update();
      }
      void this.ctx.resume().catch(() => {});
    } catch {}
  }
  close() {
    void this.ctx?.close();
  }
  update() {
    if (this.ctx && this.gain) this.gain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, .012);
  }
  play(effect: number | 'start' | 'error' | 'tick' | 'ready') {
    const c = this.ctx,
      out = this.gain;
    if (!c || !out || this.muted) return;
    function tone(hz: number, d = .35, delay = 0, vol = .18, end = hz, attack = .012) {
      const o = c!.createOscillator(),
        g = c!.createGain(),
        t = c!.currentTime + delay;
      o.frequency.setValueAtTime(hz, t).exponentialRampToValueAtTime(end, t + d);
      g.gain.setValueAtTime(0, t).linearRampToValueAtTime(vol, t + attack).exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(out!);
      o.start(t);
      o.stop(t + d);
    }
    if (effect === 'start') return tone(660, .42, 0, .14, 880);
    if (effect === 'error') return tone(150, .16, 0, .28, 58);
    if (effect === 'tick') return tone(960, .065, 0, .09);
    if (effect === 'ready') return tone(1175, .35, 0, .09);
    if (!effect) return tone(360, .62, 0, .18, 90);
    const notes = [[], [784], [587, 880], [523, 659, 784], [294, 440, 587, 740, 880], [262, 392, 523, 659, 784, 1047, 1319, 1568]];
    notes[effect].forEach((f, i) => tone(f, .4 + effect * .13, i * .085, .16));
    if (effect >= 3) tone(180, .55, 0, .085, 1100);
    if (effect === 5) tone(65, 1.8, 0, .32, 65, .28);
    if (effect === 4) {
      const b = c.createBuffer(1, c.sampleRate, c.sampleRate),
        v = b.getChannelData(0);
      for (let i = 0; i < v.length; i++) v[i] = (Math.random() - .5) * Math.sin(Math.PI * i / v.length) * .16;
      const s = c.createBufferSource(),
        f = c.createBiquadFilter();
      s.buffer = b;
      f.type = 'bandpass';
      f.frequency.setValueAtTime(300, c.currentTime).exponentialRampToValueAtTime(3200, c.currentTime + 1);
      s.connect(f).connect(out);
      s.start();
    }
  }
}
