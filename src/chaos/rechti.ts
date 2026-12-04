/* ── Rechti, das Maskottchen ──
   Frei verschiebbar (Maus, Finger, Pfeiltasten) und skalierbar (Ecke, Mausrad, zwei Finger, +/−). Erzählt Witze. */
import type { Audio } from './audio';
import type { Base } from './context';
import { pget, pset } from './storage';
import { $c, busy, L, mk, need, pk, tEl } from './util';

export const JOKES = [
  'Warum ging x² zum Therapeuten? Es fühlte sich nicht ganz faktorisiert.',
  'Ich bin nicht dick. Ich bin nur ausmultipliziert.',
  'Binome sind wie Socken: immer zu zweit.',
  'Klammer auf, Klammer zu – so einfach ist das Leben.',
  'Mein Lieblingstanz? Der Produkt-Summen-Shuffle! 💃',
  'Fun Fact: 12 = 3 · 4 = 2 · 6 = 1 · 12. 12 ist sehr gesellig.',
  'Ich habe vier Teilflächen und alle sind wunderschön.',
  'Psst … die Probe lügt nie.',
  'Quadratzahlen sind Zahlen mit Ecken und Kanten.',
  'Achtung: Dieser Hinweis enthält Spuren von Klammern.',
  'Wusstest du? Ich bin eigentlich ein Quadrat mit Selbstzweifeln.',
  'Hast du heute schon faktorisiert? Ich schon. Dreimal.',
];

export type Say = (t: string, ms?: number) => void;

interface Pt {
  x: number;
  y: number;
}

export function createRechti(b: Base, audio: Audio): { say: Say } {
  const { life } = b;
  const { SFX, tone } = audio;
  const rechti = need<HTMLButtonElement>('#c-rechti');

  let bubT = 0;
  /** Sprechblase neben Rechti (HTML erlaubt, nur eigene Texte). */
  function say(t: string, ms = 5200): void {
    if (L < 5) return;
    life.remove($c('.c-bubble'));
    const bb = mk('div', 'c-bubble');
    bb.setAttribute('role', 'status');
    bb.innerHTML = `${t}<button aria-label="Sprechblase schliessen">✕</button>`;
    need('button', bb).onclick = () => life.remove(bb);
    document.body.append(life.add(bb));
    placeBubble();
    SFX.gib(t);
    life.clear(bubT);
    bubT = life.timeout(() => life.remove(bb), ms);
  }

  const RMIN = 48,
    RMAX = () => Math.max(120, Math.min(innerWidth, innerHeight) * 0.9);
  const rs = { x: NaN, y: NaN, s: +(pget('chaos.rs') || (innerWidth < 900 ? 76 : 96)) };
  try {
    const p: unknown = JSON.parse(pget('chaos.rpos') || 'null');
    if (p && typeof p === 'object' && 'x' in p && 'y' in p) {
      rs.x = Number(p.x) * innerWidth;
      rs.y = Number(p.y) * innerHeight;
    }
  } catch {}
  function rPlace(save?: boolean): void {
    rs.s = Math.max(RMIN, Math.min(RMAX(), rs.s));
    if (isNaN(rs.x)) {
      rs.x = innerWidth - rs.s - 14;
      rs.y = innerHeight - rs.s - (innerWidth < 900 ? 84 : 14);
    }
    rs.x = Math.max(-rs.s * 0.4, Math.min(innerWidth - rs.s * 0.6, rs.x));
    rs.y = Math.max(34 - rs.s * 0.3, Math.min(innerHeight - rs.s * 0.6, rs.y));
    rechti.style.setProperty('--rx', rs.x + 'px');
    rechti.style.setProperty('--ry', rs.y + 'px');
    rechti.style.setProperty('--rs', rs.s + 'px');
    placeBubble();
    if (save) {
      pset('chaos.rpos', JSON.stringify({ x: rs.x / innerWidth, y: rs.y / innerHeight }));
      pset('chaos.rs', Math.round(rs.s));
    }
  }
  function placeBubble(): void {
    const bb = $c('.c-bubble');
    if (!bb) return;
    const bw = bb.offsetWidth,
      bh = bb.offsetHeight,
      left = rs.x - bw - 10 >= 8;
    let x = left ? rs.x - bw - 10 : rs.x + rs.s + 10;
    if (x + bw > innerWidth - 8) x = Math.max(8, innerWidth - bw - 8);
    let y = rs.y + rs.s * 0.35 - bh;
    y = Math.max(42, Math.min(innerHeight - bh - 8, y));
    bb.style.left = x + 'px';
    bb.style.top = y + 'px';
    bb.style.borderRadius = left ? '16px 16px 4px 16px' : '16px 16px 16px 4px';
    bb.style.transformOrigin = left ? '100% 100%' : '0 100%';
  }
  rPlace();
  life.on(window, 'resize', () => rPlace());

  const ptrs = new Map<number, Pt>();
  let drag: { mode: 'size' | 'move'; sx: number; sy: number; x: number; y: number; s: number } | null = null,
    moved = false,
    pinch: { d: number; s: number; cx: number; cy: number } | null = null;
  life.on<PointerEvent>(rechti, 'pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    try {
      rechti.setPointerCapture(e.pointerId);
    } catch {}
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;
    if (ptrs.size === 2) {
      const [a, c] = [...ptrs.values()] as [Pt, Pt];
      pinch = { d: Math.hypot(a.x - c.x, a.y - c.y), s: rs.s, cx: rs.x + rs.s / 2, cy: rs.y + rs.s / 2 };
      drag = null;
      return;
    }
    drag = {
      mode: tEl(e)?.closest('.c-rh') ? 'size' : 'move',
      sx: e.clientX,
      sy: e.clientY,
      x: rs.x,
      y: rs.y,
      s: rs.s,
    };
    rechti.classList.add('drag');
  });
  life.on<PointerEvent>(rechti, 'pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptrs.size >= 2) {
      const [a, c] = [...ptrs.values()] as [Pt, Pt];
      const ns = (pinch.s * Math.hypot(a.x - c.x, a.y - c.y)) / pinch.d;
      rs.s = ns;
      rs.x = pinch.cx - rs.s / 2;
      rs.y = pinch.cy - rs.s / 2;
      moved = true;
      rPlace();
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.sx,
      dy = e.clientY - drag.sy;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    if (drag.mode === 'size') rs.s = drag.s + Math.max(dx, dy);
    else {
      rs.x = drag.x + dx;
      rs.y = drag.y + dy;
    }
    rPlace();
  });
  const endPtr = (e: PointerEvent) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (ptrs.size === 0) {
      rechti.classList.remove('drag');
      if (moved) {
        rPlace(true);
        const big = drag?.mode === 'size';
        tone(big ? 520 : 320, 0, 0.12, 'sine', 0.08, big ? 900 : 180);
      }
      drag = null;
    }
  };
  life.on(rechti, 'pointerup', endPtr);
  life.on(rechti, 'pointercancel', endPtr);
  life.on<WheelEvent>(
    rechti,
    'wheel',
    (e) => {
      e.preventDefault();
      const old = rs.s;
      rs.s *= e.deltaY < 0 ? 1.12 : 1 / 1.12;
      rs.s = Math.max(RMIN, Math.min(RMAX(), rs.s));
      rs.x -= (rs.s - old) / 2;
      rs.y -= (rs.s - old) / 2;
      rPlace(true);
      tone(rs.s > old ? 700 : 400, 0, 0.05, 'square', 0.02);
    },
    { passive: false },
  );
  life.on<KeyboardEvent>(rechti, 'keydown', (e) => {
    const st = e.shiftKey ? 40 : 12;
    let used = true;
    const old = rs.s;
    if (e.key === 'ArrowLeft') rs.x -= st;
    else if (e.key === 'ArrowRight') rs.x += st;
    else if (e.key === 'ArrowUp') rs.y -= st;
    else if (e.key === 'ArrowDown') rs.y += st;
    else if (e.key === '+' || e.key === '=') {
      rs.s *= 1.12;
      rs.x -= (rs.s - old) / 2;
      rs.y -= (rs.s - old) / 2;
    } else if (e.key === '-' || e.key === '_') {
      rs.s /= 1.12;
      rs.x -= (rs.s - old) / 2;
      rs.y -= (rs.s - old) / 2;
    } else used = false;
    if (used) {
      e.preventDefault();
      e.stopPropagation();
      rPlace(true);
    }
  });
  life.on(rechti, 'click', (e) => {
    if (moved) {
      moved = false;
      e.preventDefault();
      return;
    }
    rechti.classList.remove('spin');
    void rechti.offsetWidth;
    rechti.classList.add('spin');
    SFX.boing();
    say(pk(JOKES));
  });
  life.timeout(
    () =>
      say('Hallo! Ich bin <b>Rechti</b> 🟪🟧 Es sieht so aus, als würdest du faktorisieren. Brauchst du Hilfe?', 6500),
    1800,
  );
  life.interval(() => {
    if (!busy() && Math.random() < L / 14) say(pk(JOKES));
  }, 26000);

  return { say };
}
