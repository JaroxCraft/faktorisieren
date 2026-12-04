/* ── Confetti, big words, POW, rain, flying GIFs, mouse trail ── */
import { GIF } from './assets';
import type { Audio } from './audio';
import type { Base } from './context';
import { ctx2d, L, mk, need, pk, r, tEl } from './util';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  c: string;
  t: string | null;
  life: number;
}

export const COLS = ['#ff006e', '#fb5607', '#ffbe0b', '#06d6a0', '#3a86ff', '#8338ec', '#f3aab7', '#a9d1b9'];
const GL = ['x²', '+', '·', '=', '(', ')', 'π', '✨', '🍪', '⭐'];

export type Fx = ReturnType<typeof createFx>;

export function createFx(b: Base, audio: Audio) {
  const { life, RM } = b;
  const cv = need<HTMLCanvasElement>('#c-canvas'),
    cx = ctx2d(cv);
  function fit(): void {
    cv.width = innerWidth * devicePixelRatio;
    cv.height = innerHeight * devicePixelRatio;
    cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
  fit();
  life.on(window, 'resize', fit);

  /* Confetti */
  const P: Particle[] = [];
  let raf = 0;
  function burst(x: number, y: number, n = 90, up = 1): void {
    if (L < 1 || (RM && L < 6)) return;
    for (let i = 0; i < n; i++) {
      const a = r(0, Math.PI * 2),
        sp = r(3, 13);
      P.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - r(2, 7) * up,
        g: r(0.18, 0.32),
        w: r(6, 12),
        h: r(8, 16),
        rot: r(0, 6),
        vr: r(-0.3, 0.3),
        c: pk(COLS),
        t: Math.random() < 0.18 ? pk(GL) : null,
        life: r(70, 140),
      });
    }
    if (!raf) raf = life.frame(confettiStep);
  }
  function confettiStep(): void {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i] as Particle;
      p.vy += p.g;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life--;
      if (p.life < 0 || p.y > innerHeight + 40) {
        P.splice(i, 1);
        continue;
      }
      cx.save();
      cx.translate(p.x, p.y);
      cx.rotate(p.rot);
      cx.globalAlpha = Math.min(1, p.life / 30);
      if (p.t) {
        cx.font = '700 20px "Comic Neue",sans-serif';
        cx.fillStyle = p.c;
        cx.fillText(p.t, -6, 6);
      } else {
        cx.fillStyle = p.c;
        cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      cx.restore();
    }
    raf = P.length ? life.frame(confettiStep) : 0;
    if (!raf) cx.clearRect(0, 0, innerWidth, innerHeight);
  }
  function fireworks(n = 6): void {
    for (let i = 0; i < n; i++)
      life.timeout(
        () => burst(r(innerWidth * 0.15, innerWidth * 0.85), r(innerHeight * 0.15, innerHeight * 0.55), 70),
        i * 260,
      );
  }

  /* Big words, rain, flying GIFs */
  function big(w: string, bad?: boolean): void {
    if (L < 1) return;
    const e = mk('div', 'c-big' + (bad ? ' bad' : ''));
    e.textContent = w;
    life.temp(e, 1350);
  }
  function rain(chars: readonly string[], n = 24): void {
    if (L < 5 || RM) return;
    for (let i = 0; i < n; i++) {
      const e = mk('span', 'c-rain');
      e.textContent = pk(chars);
      e.style.left = r(0, 100) + 'vw';
      e.style.animationDuration = r(1.6, 3.2) + 's';
      e.style.animationDelay = r(0, 0.8) + 's';
      e.style.setProperty('--r', r(-360, 360) + 'deg');
      life.temp(e, 4200);
    }
  }
  function fly(): void {
    if (L < 9 || RM || document.hidden) return;
    const e = mk('img', 'c-fly');
    e.src = GIF[pk(['x2', 'wow', 'rechti', 'neu', 'mail'] as const)];
    e.alt = '';
    e.style.top = r(10, 80) + 'vh';
    e.style.height = '70px';
    life.temp(e, 7200);
  }
  life.interval(fly, 16000);

  /* Mouse trail */
  let lastT = 0;
  life.on<PointerEvent>(
    window,
    'pointermove',
    (e) => {
      if (L < 5 || RM || e.pointerType !== 'mouse') return;
      const n = performance.now();
      if (n - lastT < 45) return;
      lastT = n;
      const s = mk('span', 'c-trail');
      s.textContent = pk(['x²', '+', '·', '=', '✨', '( )', '²', '⭐']);
      s.style.left = e.clientX + 8 + 'px';
      s.style.top = e.clientY + 8 + 'px';
      s.style.color = `hsl(${(n / 8) % 360},90%,55%)`;
      s.style.setProperty('--dx', r(-30, 30) + 'px');
      s.style.setProperty('--r', r(-90, 90) + 'deg');
      life.temp(s, 950);
    },
    { passive: true },
  );
  /* POW on every click */
  life.on<PointerEvent>(
    window,
    'pointerdown',
    (e) => {
      audio.ac();
      if (L < 5 || tEl(e)?.closest('input,select,textarea,#c-dlg,.c-ctl')) return;
      audio.blip();
      if (RM) return;
      const w = mk('span', 'c-pow');
      w.textContent = pk(['POW!', 'ZACK!', 'BÄM!', 'KLICK!', 'x²!', 'BOING!', 'WUMMS!']);
      w.style.left = e.clientX + 'px';
      w.style.top = e.clientY + 'px';
      w.style.setProperty('--r', r(-18, 18) + 'deg');
      life.temp(w, 700);
    },
    { passive: true },
  );

  life.onStop(() => {
    P.length = 0;
    raf = 0;
  });

  return { burst, fireworks, big, rain, fly };
}
