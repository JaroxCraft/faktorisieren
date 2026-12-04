/* ── Ton (WebAudio, erst nach erster Interaktion), Sprachausgabe, Chiptune-Musik ──
   Alle Geräusche sind synthetisch (keine Dateien, keine Lizenzen). */
import type { Base } from './context';
import { pget, pset } from './storage';
import { L, pk, r } from './util';

interface NoiseOpts {
  type?: BiquadFilterType;
  f?: number;
  f2?: number;
  q?: number;
  vol?: number;
}

export type Audio = ReturnType<typeof createAudio>;

export function createAudio(b: Base) {
  const { life } = b;
  let AC: AudioContext | null = null,
    MASTER: GainNode | null = null,
    NOISE: AudioBuffer | null = null;
  const ac = (): AudioContext | null => {
    if (!life.running) return null;
    if (!AC) {
      try {
        AC = new AudioContext();
        MASTER = AC.createGain();
        MASTER.gain.value = 0.9;
        const comp = AC.createDynamicsCompressor();
        MASTER.connect(comp).connect(AC.destination);
      } catch {
        AC = null;
      }
    }
    try {
      if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
    } catch {}
    return AC;
  };
  const OUT = (a: AudioContext): AudioNode => MASTER || a.destination;
  const on = (min = 1): AudioContext | null => (b.state.snd && L >= min ? ac() : null);

  function noiseBuf(): AudioBuffer | null {
    const a = ac();
    if (!a) return null;
    if (!NOISE) {
      NOISE = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const d = NOISE.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return NOISE;
  }
  function noise(t0: number, d: number, { type = 'bandpass', f = 1200, f2, q = 1, vol = 0.1 }: NoiseOpts = {}): void {
    const a = ac();
    if (!a || !b.state.snd || L < 1) return;
    const s = a.createBufferSource(),
      fl = a.createBiquadFilter(),
      g = a.createGain();
    s.buffer = noiseBuf();
    s.loop = true;
    fl.type = type;
    fl.Q.value = q;
    const T = a.currentTime + t0;
    fl.frequency.setValueAtTime(f, T);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, T + d);
    g.gain.setValueAtTime(0, T);
    g.gain.linearRampToValueAtTime(vol, T + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, T + d);
    s.connect(fl).connect(g).connect(OUT(a));
    s.start(T);
    s.stop(T + d + 0.05);
  }
  function tone(f: number, t0: number, d: number, type: OscillatorType = 'triangle', vol = 0.12, f2?: number): void {
    const a = ac();
    if (!a || !b.state.snd || L < 1) return;
    const o = a.createOscillator(),
      g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, a.currentTime + t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, a.currentTime + t0 + d);
    g.gain.setValueAtTime(0, a.currentTime + t0);
    g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t0 + d);
    o.connect(g).connect(OUT(a));
    o.start(a.currentTime + t0);
    o.stop(a.currentTime + t0 + d + 0.05);
  }
  const ding = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.25, 'triangle', 0.13));
  const trombone = () => {
    [392, 370, 349].forEach((f, i) => tone(f, i * 0.32, 0.3, 'sawtooth', 0.07));
    const a = ac();
    if (!a || !b.state.snd || L < 1) return;
    const o = a.createOscillator(),
      g = a.createGain(),
      lf = a.createOscillator(),
      lg = a.createGain();
    o.type = 'sawtooth';
    o.frequency.value = 330;
    lf.frequency.value = 6;
    lg.gain.value = 9;
    lf.connect(lg).connect(o.frequency);
    const t = a.currentTime + 0.96;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
    o.frequency.setValueAtTime(330, t);
    o.frequency.linearRampToValueAtTime(300, t + 1.1);
    o.connect(g).connect(OUT(a));
    o.start(t);
    lf.start(t);
    o.stop(t + 1.2);
    lf.stop(t + 1.2);
  };
  const pop = () => tone(700, 0, 0.12, 'sine', 0.1, 180);
  const blip = () => tone(r(500, 900), 0, 0.06, 'square', 0.025);

  const SFX = {
    boom() {
      const a = on();
      if (!a) return;
      const o = a.createOscillator(),
        g = a.createGain(),
        T = a.currentTime;
      o.type = 'sine';
      o.frequency.setValueAtTime(150, T);
      o.frequency.exponentialRampToValueAtTime(38, T + 0.9);
      g.gain.setValueAtTime(0.55, T);
      g.gain.exponentialRampToValueAtTime(0.001, T + 1.3);
      o.connect(g).connect(OUT(a));
      o.start(T);
      o.stop(T + 1.35);
      noise(0, 0.25, { type: 'lowpass', f: 900, vol: 0.25 });
    },
    airhorn() {
      if (!on()) return;
      [0, 0.28, 0.56].forEach((t, i) => {
        const d = i === 2 ? 0.9 : 0.22;
        [466, 470, 932, 698].forEach((f) => tone(f, t, d, 'sawtooth', 0.035, f * 0.94));
      });
    },
    coin() {
      if (!on()) return;
      tone(988, 0, 0.08, 'square', 0.05);
      tone(1319, 0.07, 0.28, 'square', 0.05);
    },
    slideUp() {
      if (!on()) return;
      tone(400, 0, 0.35, 'sine', 0.08, 1600);
    },
    slideDown() {
      if (!on()) return;
      tone(1400, 0, 0.3, 'sine', 0.07, 300);
    },
    kaching() {
      if (!on()) return;
      noise(0, 0.08, { f: 5000, q: 2, vol: 0.12 });
      [2093, 2637, 3136].forEach((f, i) => tone(f, 0.05 + i * 0.04, 0.5, 'triangle', 0.06));
    },
    boing() {
      const a = on();
      if (!a) return;
      const o = a.createOscillator(),
        g = a.createGain(),
        lf = a.createOscillator(),
        lg = a.createGain(),
        T = a.currentTime;
      o.type = 'sine';
      o.frequency.value = 180;
      lf.frequency.setValueAtTime(18, T);
      lf.frequency.linearRampToValueAtTime(4, T + 0.6);
      lg.gain.setValueAtTime(90, T);
      lg.gain.exponentialRampToValueAtTime(1, T + 0.6);
      lf.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0.18, T);
      g.gain.exponentialRampToValueAtTime(0.001, T + 0.65);
      o.connect(g).connect(OUT(a));
      o.start(T);
      lf.start(T);
      o.stop(T + 0.7);
      lf.stop(T + 0.7);
    },
    whoosh() {
      if (!on(3)) return;
      noise(0, 0.45, { f: 300, f2: 4000, q: 0.8, vol: 0.09 });
    },
    tick() {
      if (!on(5)) return;
      tone(1800, 0, 0.025, 'square', 0.012);
    },
    key() {
      if (!on(5)) return;
      noise(0, 0.03, { type: 'highpass', f: 3000, vol: 0.06 });
      tone(r(140, 220), 0, 0.03, 'square', 0.02);
    },
    quack() {
      const a = on();
      if (!a) return;
      const o = a.createOscillator(),
        f1 = a.createBiquadFilter(),
        g = a.createGain(),
        T = a.currentTime;
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(420, T);
      o.frequency.exponentialRampToValueAtTime(260, T + 0.22);
      f1.type = 'bandpass';
      f1.frequency.value = 1100;
      f1.Q.value = 4;
      g.gain.setValueAtTime(0.22, T);
      g.gain.exponentialRampToValueAtTime(0.001, T + 0.25);
      o.connect(f1).connect(g).connect(OUT(a));
      o.start(T);
      o.stop(T + 0.27);
    },
    modem() {
      if (!on(9)) return;
      for (let i = 0; i < 10; i++) tone(pk([1200, 2100, 980, 1650, 2400]), i * 0.09, 0.09, 'square', 0.025);
      noise(0.9, 0.5, { f: 2400, q: 0.5, vol: 0.05 });
    },
    crunch(v = 0.05) {
      if (!on(7)) return;
      for (let i = 0; i < 5; i++)
        noise(i * 0.025 + r(0, 0.01), 0.04, { type: 'bandpass', f: r(1500, 4500), q: 3, vol: v });
    },
    drum() {
      if (!on(5)) return;
      for (let i = 0; i < 8; i++) noise(i * 0.035, 0.03, { type: 'bandpass', f: 1800, q: 1, vol: 0.05 + i * 0.006 });
    },
    /** Rechti brabbelt (Länge je nach Text). */
    gib(t: string) {
      if (!on(5)) return;
      const n = Math.min(36, String(t).replace(/<[^>]+>/g, '').length);
      const base = r(380, 520);
      for (let i = 0; i < n; i += 2) tone(base * pk([1, 1.12, 1.26, 0.9, 1.33]), i * 0.035, 0.04, 'square', 0.018);
    },
  };

  function speak(t: string): void {
    if (!b.state.snd || L < 7 || !life.running) return;
    try {
      const s = window.speechSynthesis;
      if (!s) return;
      s.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'de-DE';
      u.rate = 1.05;
      u.pitch = r(0.8, 1.4);
      const v = s.getVoices().find((v) => /^de/i.test(v.lang));
      if (v) u.voice = v;
      s.speak(u);
    } catch {}
  }
  const fanfare = () => {
    [
      [523, 659, 784],
      [587, 740, 880],
      [659, 831, 988],
      [1047, 1319, 1568],
    ].forEach((ch, i) => ch.forEach((f) => tone(f, i * 0.18, i === 3 ? 0.7 : 0.16, 'square', 0.04)));
  };

  /* ── Hintergrundmusik (Chiptune, selbst komponiert), ab Stufe 9, erst nach erster Interaktion ── */
  let MUS = pget('chaos.music') !== '0',
    musOn = false,
    musT = 0,
    mStep = 0;
  const BASS = [45, 45, 57, 45, 48, 48, 60, 48, 43, 43, 55, 43, 40, 40, 52, 47],
    ARP = [69, 72, 76, 72, 67, 71, 74, 71, 67, 71, 74, 79, 64, 68, 71, 76];
  const mf = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
  function startMus(): void {
    if (musOn || !MUS || !b.state.snd || L < 9) return;
    const a = ac();
    if (!a) return;
    musOn = true;
    let next = a.currentTime + 0.05;
    const spb = 60 / 140 / 2;
    const sched = () => {
      if (!musOn) return;
      while (next < a.currentTime + 0.2) {
        const i = mStep % 16,
          d = next - a.currentTime;
        tone(mf(BASS[i] ?? 45), d, spb * 0.9, 'square', 0.03);
        tone(mf(ARP[(i + Math.floor(mStep / 16)) % 16] ?? 69), d, spb * 0.5, 'triangle', 0.028);
        if (i % 4 === 0) noise(d, 0.12, { type: 'lowpass', f: 160, vol: 0.16 });
        if (i % 4 === 2) noise(d, 0.05, { type: 'highpass', f: 5000, vol: 0.04 });
        mStep++;
        next += spb;
      }
      musT = life.timeout(sched, 60);
    };
    sched();
  }
  function stopMus(): void {
    musOn = false;
    life.clear(musT);
  }
  /** Musik-Schalter umlegen; liefert den neuen Zustand. */
  function toggleMus(): boolean {
    MUS = !MUS;
    pset('chaos.music', MUS ? '1' : '0');
    if (MUS) startMus();
    else stopMus();
    return MUS;
  }
  const musEnabled = () => MUS;

  /** Alles verstummen lassen (bei stop()). */
  function close(): void {
    stopMus();
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    const a = AC;
    AC = null;
    MASTER = null;
    NOISE = null;
    if (a) a.close().catch(() => {});
  }

  return {
    ac,
    on,
    noise,
    tone,
    ding,
    trombone,
    pop,
    blip,
    SFX,
    speak,
    fanfare,
    startMus,
    stopMus,
    toggleMus,
    musEnabled,
    close,
  };
}
