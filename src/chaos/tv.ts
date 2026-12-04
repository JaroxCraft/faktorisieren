/* ══════════════ BRAINROT-TV ══════════════
   Kanal 1: Runner (eigene Grafik, Subway-Surfers-Parodie). Kanal 2: Seife schneiden / Hydraulikpresse.
   Wenn erlaubt: echte Videos per YouTube-Einbettung (offizieller Subway-Surfers-Kanal «No Copyright», Seifen-ASMR).
   Ein Wächter prüft, ob der Player antwortet (postMessage) bzw. ob Sicherheitsregeln blockieren → sonst eigene Version. */
import type { Audio } from './audio';
import type { Base } from './context';
import { COLS } from './fx';
import { auraText } from './reactions';
import { pget, pset } from './storage';
import { ctx2d, insert, L, need, pk, r } from './util';

const YT = { run: ['i0M4ARe9v0Y', 'dsIOso4gsQI'], soap: ['JZj2HF_UP0M', '6S28fH1qUNc'] };
const W = 320,
  HZ = 52,
  GY = 180;
const SOAPS: [string, string, string][] = [
  ['#ff9ecd', '#ffd1e8', '#c77dff'],
  ['#8ee3ef', '#c7f9ff', '#4cc9f0'],
  ['#b8f2a5', '#e8ffd9', '#52b788'],
  ['#ffd166', '#fff1c1', '#f77f00'],
  ['#cdb4db', '#f1e4ff', '#9d4edd'],
];
const BODY: [string, number, number][] = [
  ['#f3aab7', -16, -30],
  ['#f8c890', 0, -30],
  ['#a9d1b9', -16, -14],
  ['#cfb8e8', 0, -14],
];

interface Obs {
  lane: number;
  z: number;
  k: 'train' | 'bar';
  c: string;
}
interface Coin {
  lane: number;
  z: number;
}
interface Pop {
  x: number;
  y: number;
  t: number;
  txt: string;
}
interface Slice {
  x: number;
  y: number;
  rot: number;
  vr: number;
  vx: number;
  vy: number;
  c: [string, string, string];
  curl: number;
}
interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  c: string;
  l: number;
}

/** Externe Videos nur bei http(s) und nicht-opaker Herkunft (nicht in Sandbox-iframes, nicht file://). */
function externalAllowed(): boolean {
  const opaque = (() => {
    try {
      return self.origin === 'null';
    } catch {
      return true;
    }
  })();
  return !opaque && /^https?:$/.test(location.protocol);
}

export function setupTV(b: Base, audio: Audio): void {
  const { life, H, RM, state } = b;
  const { SFX, on, tone, noise } = audio;
  const canExt = externalAllowed();
  let SRC = pget('chaos.src') || (canExt ? 'yt' : 'own'),
    tvMin = pget('chaos.tvmin') === '1' || innerWidth < 900,
    ch2: 'soap' | 'press' = 'soap';
  insert(
    life,
    document.body,
    'beforeend',
    `<section class="c-tv" id="c-tv" aria-label="Brainrot-TV"><header class="c-tvh"><b>BRAINROT-TV</b><span class="c-live"><i></i>LIVE</span><span class="c-aura" title="Aura-Punkte">AURA <b id="c-aura">${auraText(state.aura)}</b></span><span class="c-tvbtns"><button id="c-src" aria-label="Videoquelle wechseln"></button><button id="c-ch" aria-label="Kanal wechseln">CH+</button><button id="c-min" aria-label="Brainrot-TV verkleinern">▁</button></span></header>
<div class="c-tvb"><div class="c-scr" id="c-s1"><canvas id="c-run" aria-label="Runner-Spiel, läuft von selbst"></canvas><span class="c-lab">🛹 SIGMA RUN</span></div><div class="c-scr" id="c-s2"><canvas id="c-soap" aria-label="Seife wird in Scheiben geschnitten"></canvas><span class="c-lab" id="c-lab2">🧼 SEIFE ASMR</span></div></div>
<p class="c-tvn" id="c-tvn" role="status"></p></section><button class="c-tvpill" id="c-tvpill" aria-label="Brainrot-TV öffnen">📺 TV</button>`,
  );
  const tv = need('#c-tv'),
    pill = need('#c-tvpill'),
    srcBtn = need('#c-src');
  function tvState(): void {
    const show = L >= 7;
    tv.hidden = !show || tvMin;
    H.classList.toggle('tvopen', !tv.hidden);
    pill.hidden = !show || !tvMin;
    srcBtn.textContent = SRC === 'yt' ? '▶ YouTube' : '★ Eigen';
    srcBtn.title =
      SRC === 'yt'
        ? 'Auf eigene Animationen umschalten'
        : canExt
          ? 'Echte Videos von YouTube laden'
          : 'Externe Videos sind hier vermutlich blockiert – trotzdem versuchen';
    pset('chaos.tvmin', tvMin ? '1' : '0');
  }
  need('#c-min').onclick = () => {
    tvMin = true;
    tvState();
    SFX.slideDown();
  };
  pill.onclick = () => {
    tvMin = false;
    tvState();
    SFX.slideUp();
    mount();
  };
  srcBtn.onclick = () => {
    SRC = SRC === 'yt' ? 'own' : 'yt';
    pset('chaos.src', SRC);
    tvState();
    mount();
    SFX.whoosh();
  };
  need('#c-ch').onclick = () => {
    ch2 = ch2 === 'soap' ? 'press' : 'soap';
    mount();
    SFX.whoosh();
  };
  const tvn = need('#c-tvn');
  let noteT = 0;
  const note = (t: string) => {
    tvn.textContent = t;
    life.clear(noteT);
    noteT = life.timeout(() => (tvn.textContent = ''), 7000);
  };

  /* YouTube-Wächter */
  let ytOK: { s1?: 1; s2?: 1 } = {},
    ytTimer = 0;
  life.on<MessageEvent>(window, 'message', (e) => {
    let host: string;
    try {
      host = new URL(e.origin).hostname;
    } catch {
      return;
    }
    if (!/(^|\.)youtube(-nocookie)?\.com$/.test(host)) return;
    let d: unknown = e.data;
    try {
      if (typeof d === 'string') d = JSON.parse(d);
    } catch {
      return;
    }
    if (!d || typeof d !== 'object' || !('id' in d) || !d.id) return;
    const ev = 'event' in d ? d.event : undefined;
    if (ev === 'onError') fallback('Video-Fehler ' + String('info' in d ? (d.info ?? '') : ''));
    else if (d.id === 's1' || d.id === 's2') ytOK[d.id] = 1;
  });
  life.on<SecurityPolicyViolationEvent>(document, 'securitypolicyviolation', (e) => {
    if (/youtube/.test(e.blockedURI || '')) fallback('durch Sicherheitsregeln blockiert');
  });
  function fallback(why: string): void {
    if (SRC !== 'yt') return;
    SRC = 'own';
    tvState();
    mount();
    note('YouTube geht hier nicht (' + why + '). Eigene Version läuft ✨');
  }
  function ytFrame(id: string, slot: 's1' | 's2'): HTMLIFrameElement {
    const ifr = document.createElement('iframe');
    ifr.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&rel=0&playsinline=1&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    ifr.title =
      slot === 's1' ? 'Subway Surfers Gameplay (YouTube, offizieller Kanal)' : 'Seife schneiden ASMR (YouTube)';
    ifr.allow = 'autoplay; encrypted-media; picture-in-picture';
    ifr.referrerPolicy = 'strict-origin-when-cross-origin';
    life.on(ifr, 'load', () => {
      const ping = () => {
        try {
          ifr.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: slot, channel: 'widget' }), '*');
        } catch {}
      };
      ping();
      life.timeout(ping, 800);
      life.timeout(ping, 2000);
    });
    return ifr;
  }
  const s1 = need('#c-s1'),
    s2 = need('#c-s2'),
    lab2 = need('#c-lab2');
  function mount(): void {
    lab2.textContent = ch2 === 'soap' ? '🧼 SEIFE ASMR' : '🗜️ HYDRAULIKPRESSE';
    s1.querySelector('iframe')?.remove();
    s2.querySelector('iframe')?.remove();
    ytOK = {};
    if (tvMin || L < 7 || SRC !== 'yt') {
      tv.classList.remove('yt');
      return;
    }
    tv.classList.add('yt');
    s1.append(ytFrame(pk(YT.run), 's1'));
    if (ch2 === 'soap') s2.append(ytFrame(pk(YT.soap), 's2'));
    life.clear(ytTimer);
    ytTimer = life.timeout(() => {
      if (SRC === 'yt' && !ytOK.s1) fallback('keine Antwort vom Player');
    }, 8000);
  }

  /* ── Kanal 1: Runner ── */
  const RC = need<HTMLCanvasElement>('#c-run'),
    rx = ctx2d(RC),
    SC2 = need<HTMLCanvasElement>('#c-soap'),
    sx = ctx2d(SC2);
  const run = {
    lane: 1,
    lx: 1,
    jump: 0,
    obs: [] as Obs[],
    coins: [] as Coin[],
    score: 0,
    coin: 0,
    spd: 0.55,
    t: 0,
    pop: [] as Pop[],
  };
  const proj = (lane: number, z: number) => {
    const p = 1 - z,
      y = HZ + (GY - HZ) * p * p,
      s = 0.08 + 0.92 * p * p,
      x = W / 2 + (lane - 1) * 95 * s;
    return { x, y, s };
  };
  function spawn(): void {
    const lane = Math.floor(r(0, 3));
    if (Math.random() < 0.62)
      run.obs.push({
        lane,
        z: 1,
        k: Math.random() < 0.7 ? 'train' : 'bar',
        c: pk(['#e63946', '#457b9d', '#f4a261', '#2a9d8f', '#8338ec']),
      });
    else for (let i = 0; i < 5; i++) run.coins.push({ lane, z: 1 + i * 0.07 });
  }
  function drawRun(dt: number): void {
    const x = rx;
    run.t += dt;
    run.spd = Math.min(1.25, run.spd + dt * 0.004);
    run.score += Math.round(dt * 60 * run.spd);
    const sky = x.createLinearGradient(0, 0, 0, HZ);
    sky.addColorStop(0, '#5ec8ff');
    sky.addColorStop(1, '#ffe0f0');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, HZ + 2);
    for (let i = 0; i < 9; i++) {
      const bx = ((((i * 47 - run.t * 6) % (W + 60)) + W + 60) % (W + 60)) - 40;
      x.fillStyle = ['#7b8cde', '#9aa7e8', '#6c7bd1'][i % 3] as string;
      x.fillRect(bx, HZ - 18 - ((i * 13) % 22), 34, 40);
    }
    x.fillStyle = '#6b5b4b';
    x.beginPath();
    x.moveTo(0, GY);
    x.lineTo(W / 2 - 28, HZ);
    x.lineTo(W / 2 + 28, HZ);
    x.lineTo(W, GY);
    x.fill();
    x.fillStyle = '#ff5ca8';
    x.beginPath();
    x.moveTo(0, HZ);
    x.lineTo(W / 2 - 28, HZ);
    x.lineTo(0, GY * 0.75);
    x.fill();
    x.fillStyle = '#ffd23f';
    x.beginPath();
    x.moveTo(W, HZ);
    x.lineTo(W / 2 + 28, HZ);
    x.lineTo(W, GY * 0.75);
    x.fill();
    x.fillStyle = '#fff';
    x.font = '700 12px "Comic Neue",sans-serif';
    x.fillText('x² ✌', 14, HZ + 26);
    x.fillText('(x+3)(x+4)', W - 80, HZ + 26);
    const ph = (run.t * run.spd * 2.2) % 1;
    x.strokeStyle = '#3b2f25';
    for (let k = 0; k < 14; k++) {
      const z = 1 - (k + ph) / 14;
      if (z < 0) continue;
      for (let l = 0; l < 3; l++) {
        const a = proj(l - 0.38, z),
          c = proj(l + 0.38, z);
        x.lineWidth = Math.max(1, a.s * 5);
        x.beginPath();
        x.moveTo(a.x, a.y);
        x.lineTo(c.x, c.y);
        x.stroke();
      }
    }
    x.strokeStyle = '#c9c9c9';
    x.lineWidth = 1.4;
    for (let l = 0; l < 3; l++)
      for (const o of [-0.22, 0.22]) {
        const a = proj(l + o, 1),
          c = proj(l + o, 0);
        x.beginPath();
        x.moveTo(a.x, a.y);
        x.lineTo(c.x, c.y);
        x.stroke();
      }
    if (Math.random() < dt * 1.5 * run.spd) spawn();
    const v = dt * 0.42 * run.spd;
    run.obs.forEach((o) => (o.z -= v));
    run.coins.forEach((o) => (o.z -= v));
    const danger = (l: number) => run.obs.some((o) => o.lane === l && o.k === 'train' && o.z < 0.55 && o.z > 0.02);
    if (danger(run.lane)) {
      const opts = [run.lane - 1, run.lane + 1].filter((l) => l >= 0 && l < 3 && !danger(l));
      if (opts.length) run.lane = pk(opts);
    }
    if (run.obs.some((o) => o.lane === run.lane && o.k === 'bar' && o.z < 0.2 && o.z > 0.08) && run.jump <= 0)
      run.jump = 1;
    type Item = (Obs & { t: 'o' }) | (Coin & { t: 'c' });
    const items: Item[] = [
      ...run.obs.map((o): Item => ({ ...o, t: 'o' })),
      ...run.coins.map((o): Item => ({ ...o, t: 'c' })),
    ]
      .filter((o) => o.z > 0 && o.z < 1)
      .sort((a, c) => c.z - a.z);
    for (const it of items) {
      const p = proj(it.lane, it.z);
      if (it.t === 'c') {
        x.fillStyle = '#ffd60a';
        x.strokeStyle = '#b8860b';
        x.lineWidth = 1.5;
        x.beginPath();
        x.ellipse(p.x, p.y - 26 * p.s, Math.max(0.5, 9 * p.s * Math.abs(Math.cos(run.t * 5))), 9 * p.s, 0, 0, 7);
        x.fill();
        x.stroke();
      } else if (it.k === 'train') {
        const w = 64 * p.s,
          h = 74 * p.s;
        x.fillStyle = it.c;
        x.fillRect(p.x - w / 2, p.y - h, w, h);
        x.fillStyle = '#dff6ff';
        x.fillRect(p.x - w * 0.38, p.y - h * 0.86, w * 0.76, h * 0.32);
        x.fillStyle = '#ffef9f';
        x.fillRect(p.x - w * 0.36, p.y - h * 0.2, w * 0.14, h * 0.1);
        x.fillRect(p.x + w * 0.22, p.y - h * 0.2, w * 0.14, h * 0.1);
        x.strokeStyle = '#0005';
        x.lineWidth = 1;
        x.strokeRect(p.x - w / 2, p.y - h, w, h);
      } else {
        const w = 60 * p.s;
        x.fillStyle = '#fff';
        x.fillRect(p.x - w / 2, p.y - 22 * p.s, w, 9 * p.s);
        x.fillStyle = '#e63946';
        for (let i = 0; i < 4; i++) x.fillRect(p.x - w / 2 + (i * w) / 4, p.y - 22 * p.s, w / 8, 9 * p.s);
        x.fillStyle = '#555';
        x.fillRect(p.x - w / 2, p.y - 14 * p.s, 3 * p.s, 14 * p.s);
        x.fillRect(p.x + w / 2 - 3 * p.s, p.y - 14 * p.s, 3 * p.s, 14 * p.s);
      }
    }
    run.coins = run.coins.filter((o) => {
      if (o.z < 0.06 && o.lane === run.lane) {
        run.coin++;
        run.score += 50;
        run.pop.push({ x: proj(o.lane, 0.05).x, y: 120, t: 1, txt: '+1 AURA' });
        if (!tvMin && Math.random() < 0.35 && on(7)) tone(1568, 0, 0.05, 'square', 0.015);
        return false;
      }
      return o.z > -0.05;
    });
    run.obs = run.obs.filter((o) => o.z > -0.1);
    run.lx += (run.lane - run.lx) * Math.min(1, dt * 10);
    if (run.jump > 0) run.jump -= dt * 1.8;
    const jy = run.jump > 0 ? Math.sin(run.jump * Math.PI) * 38 : 0;
    const P = proj(run.lx, 0.02),
      bx = P.x,
      by = P.y - 12 - jy;
    x.fillStyle = '#13233a';
    x.fillRect(bx - 24, by + 12, 48, 6);
    x.fillStyle = '#06d6a0';
    x.fillRect(bx - 22, by + 12, 44, 3);
    BODY.forEach(([cc, dx, dy]) => {
      x.fillStyle = cc;
      x.fillRect(bx + dx, by + dy, 16, 16);
      x.strokeStyle = '#13233a';
      x.lineWidth = 1.5;
      x.strokeRect(bx + dx, by + dy, 16, 16);
    });
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(bx - 5, by - 20, 4, 0, 7);
    x.arc(bx + 5, by - 20, 4, 0, 7);
    x.fill();
    x.fillStyle = '#13233a';
    x.beginPath();
    x.arc(bx - 4, by - 20, 2, 0, 7);
    x.arc(bx + 6, by - 20, 2, 0, 7);
    x.fill();
    run.pop = run.pop.filter((p) => {
      p.t -= dt * 1.2;
      p.y -= dt * 30;
      x.globalAlpha = Math.max(0, p.t);
      x.fillStyle = '#ffd60a';
      x.strokeStyle = '#000';
      x.lineWidth = 3;
      x.font = '400 13px Bungee,sans-serif';
      x.strokeText(p.txt, p.x - 30, p.y);
      x.fillText(p.txt, p.x - 30, p.y);
      x.globalAlpha = 1;
      return p.t > 0;
    });
    x.fillStyle = '#000a';
    x.fillRect(6, 6, 122, 34);
    x.fillStyle = '#fff';
    x.font = '400 11px Bungee,sans-serif';
    x.fillText('SCORE ' + String(run.score).padStart(7, '0'), 12, 20);
    x.fillStyle = '#ffd60a';
    x.fillText('● ' + run.coin + '  ×' + (1 + Math.floor(run.spd * 4)), 12, 34);
  }

  /* ── Kanal 2: Seife schneiden & Hydraulikpresse ── */
  const soap = {
    w: 150,
    slices: [] as Slice[],
    crumbs: [] as Bit[],
    col: SOAPS[0] as [string, string, string],
    kn: 0,
    knd: 1,
    t: 0,
  };
  const press = { y: 0, st: 0, t: 0, term: '', res: '', sq: 1, parts: [] as Bit[] };
  function newPress(): void {
    const p = Math.floor(r(1, 9));
    let q = Math.floor(r(2, 10));
    if (p === q) q++;
    press.term = `x²+${p + q}x+${p * q}`;
    press.res = `(x+${p})(x+${q})`;
    press.st = 0;
    press.y = 0;
    press.sq = 1;
    press.t = 0;
  }
  newPress();
  function drawSoap(dt: number): void {
    const x = sx;
    soap.t += dt;
    const bg = x.createLinearGradient(0, 0, 0, 180);
    bg.addColorStop(0, '#fdf0ff');
    bg.addColorStop(1, '#e3d5ff');
    x.fillStyle = bg;
    x.fillRect(0, 0, W, 180);
    x.fillStyle = '#d6c4a8';
    x.fillRect(0, 140, W, 40);
    x.fillStyle = '#c2ad8c';
    for (let i = 0; i < W; i += 26) x.fillRect(i, 140, 2, 40);
    const bx = 70,
      by = 60,
      bh = 80,
      w = soap.w,
      [c1, c2, c3] = soap.col;
    const g = x.createLinearGradient(bx, by, bx, by + bh);
    g.addColorStop(0, c2);
    g.addColorStop(0.5, c1);
    g.addColorStop(1, c3);
    x.fillStyle = g;
    x.beginPath();
    x.rect(bx, by, w, bh);
    x.fill();
    x.fillStyle = '#ffffffaa';
    for (let i = 0; i < 26; i++)
      x.fillRect(bx + ((i * 37) % Math.max(10, w - 6)) + 3, by + ((i * 53) % (bh - 6)) + 3, 2, 2);
    x.strokeStyle = '#ffffff66';
    x.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      x.beginPath();
      x.moveTo(bx, by + (i * bh) / 4);
      x.lineTo(bx + w, by + (i * bh) / 4);
      x.stroke();
    }
    const kx = bx + w - 6;
    soap.kn += dt * soap.knd * 1.6;
    if (soap.kn >= 1) {
      soap.kn = 1;
      soap.knd = -1;
      soap.w -= 7;
      soap.slices.push({
        x: kx - 2,
        y: by,
        rot: 0,
        vr: r(0.8, 2),
        vx: r(18, 40),
        vy: -r(10, 30),
        c: soap.col,
        curl: 0,
      });
      for (let i = 0; i < 14; i++)
        soap.crumbs.push({ x: kx, y: by + bh * r(0.2, 1), vx: r(-10, 40), vy: r(-40, 0), c: pk(soap.col), l: 1 });
      if (!tvMin) SFX.crunch(0.04);
    }
    if (soap.kn <= 0) {
      soap.kn = 0;
      soap.knd = 1;
      if (soap.w < 40) {
        soap.w = 150;
        soap.col = pk(SOAPS);
      }
    }
    const ky = by - 46 + soap.kn * (bh + 40);
    x.fillStyle = '#e9ecef';
    x.beginPath();
    x.moveTo(kx, ky - 60);
    x.lineTo(kx + 3, ky - 60);
    x.lineTo(kx + 3, ky + 40);
    x.lineTo(kx, ky + 46);
    x.closePath();
    x.fill();
    x.strokeStyle = '#adb5bd';
    x.stroke();
    x.fillStyle = '#8d5524';
    x.fillRect(kx - 3, ky - 96, 9, 38);
    soap.slices = soap.slices.filter((s) => {
      s.curl = Math.min(1, s.curl + dt * 1.5);
      s.x += s.vx * dt;
      s.vy += 120 * dt;
      s.y += s.vy * dt;
      s.rot += s.vr * dt;
      if (s.y > 118) {
        s.y = 118;
        s.vy = 0;
        s.vx *= 0.9;
        s.vr *= 0.9;
      }
      x.save();
      x.translate(s.x, s.y + bh / 2);
      x.rotate(s.rot * 0.6);
      const gg = x.createLinearGradient(0, -bh / 2, 0, bh / 2);
      gg.addColorStop(0, s.c[1]);
      gg.addColorStop(1, s.c[2]);
      x.fillStyle = gg;
      x.beginPath();
      x.moveTo(0, -bh / 2);
      x.quadraticCurveTo(14 + s.curl * 30, 0, s.curl * 10, (bh / 2) * (1 - s.curl * 0.4));
      x.lineTo(5, (bh / 2) * (1 - s.curl * 0.4));
      x.quadraticCurveTo(20 + s.curl * 30, 0, 6, -bh / 2);
      x.fill();
      x.restore();
      return s.x < W + 40;
    });
    if (soap.slices.length > 6) soap.slices.shift();
    soap.crumbs = soap.crumbs.filter((cr) => {
      cr.vy += 160 * dt;
      cr.x += cr.vx * dt;
      cr.y += cr.vy * dt;
      if (cr.y > 140) {
        cr.y = 140;
        cr.vx *= 0.8;
        cr.l -= dt * 0.5;
      }
      x.fillStyle = cr.c;
      x.globalAlpha = Math.max(0, cr.l);
      x.fillRect(cr.x, cr.y, 3, 3);
      x.globalAlpha = 1;
      return cr.l > 0;
    });
    x.fillStyle = '#0008';
    x.fillRect(6, 6, 140, 20);
    x.fillStyle = '#fff';
    x.font = '700 12px "Comic Neue",sans-serif';
    x.fillText('so satisfying 😌 ' + '✨'.repeat(1 + (Math.floor(soap.t * 2) % 3)), 12, 20);
  }
  function drawPress(dt: number): void {
    const x = sx;
    press.t += dt;
    x.fillStyle = '#2b2d42';
    x.fillRect(0, 0, W, 180);
    x.fillStyle = '#8d99ae';
    x.fillRect(30, 0, 14, 180);
    x.fillRect(W - 44, 0, 14, 180);
    x.fillStyle = '#ef233c';
    x.fillRect(0, 0, W, 10);
    if (press.st === 0) {
      press.y += dt * 90;
      if (press.y >= 62) {
        press.y = 62;
        press.st = 1;
        press.t = 0;
        if (!tvMin && on(7)) {
          SFX.crunch(0.08);
          noise(0, 0.3, { type: 'lowpass', f: 300, vol: 0.2 });
        }
        for (let i = 0; i < 40; i++)
          press.parts.push({ x: W / 2 + r(-60, 60), y: 140, vx: r(-120, 120), vy: r(-160, -30), c: pk(COLS), l: 1 });
      }
    } else if (press.st === 1) {
      press.sq = Math.max(0.18, press.sq - dt * 2.5);
      if (press.t > 0.9) {
        press.st = 2;
        press.t = 0;
      }
    } else {
      press.y = Math.max(0, press.y - dt * 120);
      press.sq = Math.min(1, press.sq + dt * 3);
      if (press.t > 2.2) newPress();
    }
    const py = 10 + press.y;
    x.fillStyle = '#adb5bd';
    x.fillRect(60, py, 200, 28);
    x.fillStyle = '#6c757d';
    x.fillRect(150, 0, 20, py);
    x.fillStyle = '#ffd60a';
    for (let i = 0; i < 8; i++) x.fillRect(64 + i * 25, py + 22, 12, 6);
    const bh = 60 * press.sq,
      bw = 120 / Math.sqrt(press.sq);
    x.fillStyle = '#ff006e';
    x.fillRect(W / 2 - bw / 2, 140 - bh, bw, bh);
    x.strokeStyle = '#000';
    x.lineWidth = 2;
    x.strokeRect(W / 2 - bw / 2, 140 - bh, bw, bh);
    x.save();
    x.translate(W / 2, 140 - bh / 2);
    x.scale(1 / Math.sqrt(press.sq), press.sq);
    x.fillStyle = '#fff';
    x.font = 'italic 700 17px "Liberation Serif",Georgia,serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(press.st === 2 ? press.res : press.term, 0, 0);
    x.restore();
    x.fillStyle = '#495057';
    x.fillRect(0, 140, W, 40);
    press.parts = press.parts.filter((p) => {
      p.vy += 300 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.l -= dt * 0.8;
      x.fillStyle = p.c;
      x.globalAlpha = Math.max(0, p.l);
      x.fillRect(p.x, p.y, 4, 4);
      x.globalAlpha = 1;
      return p.l > 0 && p.y < 190;
    });
    if (press.st === 2) {
      x.fillStyle = '#ffd60a';
      x.font = '400 16px Bungee,sans-serif';
      x.textAlign = 'center';
      x.fillText('FAKTORISIERT!', W / 2, 60);
      x.textAlign = 'start';
    }
  }
  function sizeTV(): void {
    const k = Math.min(2, devicePixelRatio || 1);
    for (const [cv2, c2] of [
      [RC, rx],
      [SC2, sx],
    ] as const) {
      cv2.width = W * k;
      cv2.height = 180 * k;
      c2.setTransform(k, 0, 0, k, 0, 0);
    }
  }
  sizeTV();
  let lastF = 0;
  function tvLoop(ts: number): void {
    life.frame(tvLoop);
    if (tvMin || L < 7 || document.hidden || tv.hidden) return;
    if (ts - lastF < 33) return;
    const dt = lastF ? Math.min(0.1, (ts - lastF) / 1000) : 0.033;
    lastF = ts;
    if (!(SRC === 'yt' && ytOK.s1)) drawRun(dt);
    if (!(SRC === 'yt' && ytOK.s2 && ch2 === 'soap')) (ch2 === 'soap' ? drawSoap : drawPress)(dt);
  }
  if (RM) {
    drawRun(0.03);
    drawSoap(0.03);
  } else life.frame(tvLoop);
  life.interval(() => {
    if (!tvMin && L >= 7 && SRC !== 'yt' && Math.random() < 0.5) {
      ch2 = ch2 === 'soap' ? 'press' : 'soap';
      mount();
    }
  }, 30000);
  tvState();
  mount();
}
