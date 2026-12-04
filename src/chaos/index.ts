/* ══════════════ CHAOS MODE ══════════════
   Deliberately over-the-top fun layer. Talks to the app only through the DOM.
   startChaos() turns everything on, stop() removes everything again (classes, nodes, listeners, timers, sound). */
import './chaos.css';

import { GIF } from './assets';
import { createAudio } from './audio';
import type { Base } from './context';
import { setupDeco } from './deco';
import { createFx } from './fx';
import { Life } from './lifecycle';
import { createPopups } from './popups';
import { setupReactions } from './reactions';
import { createRechti } from './rechti';
import { pget, pset } from './storage';
import { setupTV } from './tv';
import { $c, insert, L, need, tEl } from './util';

const FONTS = 'https://fonts.googleapis.com/css2?family=Bungee&family=Comic+Neue:wght@400;700&display=swap';
const LEVEL_CLASSES = ['chaos', 'l3', 'l5', 'l7', 'l9', 'l11', 'tvopen'];

export interface ChaosHandle {
  stop(): void;
}
let current: ChaosHandle | null = null;

/** Turn chaos on. If it is already running, its handle is returned (nothing is inserted twice). */
export function startChaos(): ChaosHandle {
  if (current) return current;
  const life = new Life();
  const H = document.documentElement;
  const b: Base = {
    life,
    H,
    RM: matchMedia('(prefers-reduced-motion: reduce)').matches,
    state: { snd: pget('chaos.sound') !== '0', aura: +(pget('chaos.aura') || 0) },
  };
  const handle: ChaosHandle = {
    stop() {
      if (current !== handle) return;
      current = null;
      life.stop();
    },
  };
  current = handle;
  try {
    run(b);
  } catch (e) {
    // Don't leave a half-started chaos behind
    handle.stop();
    throw e;
  }
  return handle;
}

function run(b: Base): void {
  const { life, H } = b;

  /* Load fonts (Bungee, Comic Neue) */
  try {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = FONTS;
    document.head.append(life.add(l));
  } catch {}

  /* GIFs as CSS variables */
  for (const [k, v] of Object.entries(GIF)) H.style.setProperty('--g-' + k, `url("${v}")`);
  life.onStop(() => {
    for (const k of Object.keys(GIF)) H.style.removeProperty('--g-' + k);
    H.classList.remove(...LEVEL_CLASSES);
  });

  /* ── Scaffolding ── */
  insert(
    life,
    document.body,
    'beforeend',
    `
<div class="c-ticker" aria-hidden="true"><span>+++ EILMELDUNG: x² + 7x + 12 endlich faktorisiert – Täter: (x + 3)(x + 4) +++ Klammern ausverkauft! +++ Wissenschaftler bestätigen: 3 · 4 ist immer noch 12 +++ Quadratzahl des Tages: 49 (wow) +++ Rechti gewinnt «Rechteck des Jahres» +++ Lehrperson empfiehlt: Probe machen!!! +++ Neu: jetzt mit 300 % mehr Binomen +++</span></div>
<canvas id="c-canvas" aria-hidden="true"></canvas>
<button class="c-rechti" id="c-rechti" aria-label="Rechti, das Maskottchen. Klicken: Witz. Ziehen: verschieben. Ecke ziehen, Mausrad oder zwei Finger: Grösse. Tastatur: Pfeile verschieben, Plus und Minus skalieren."><span class="c-rh" aria-hidden="true"></span></button>
<div class="c-ctl" role="group" aria-label="Ton, Musik und Patchnotes"><button id="c-snd" aria-label="Ton an/aus"></button><button id="c-pn" aria-label="Patchnotes anzeigen" title="Patchnotes">📜</button></div>
<dialog id="c-dlg" aria-label="Popup"></dialog>`,
  );

  /* ── Level (fixed at 11) ── */
  const sndBtn = need('#c-snd');
  function applyLevel(): void {
    H.classList.toggle('chaos', L > 0);
    for (const t of [3, 5, 7, 9, 11]) H.classList.toggle('l' + t, L >= t);
    sndBtn.textContent = b.state.snd ? '🔊' : '🔇';
  }
  applyLevel();

  const audio = createAudio(b);
  life.onStop(() => audio.close());
  const { SFX } = audio;

  /* Sounds for app interactions */
  life.on<PointerEvent>(document, 'pointerover', (e) => {
    const t = tEl(e)?.closest('.btn,.nv,.lv,.lvrow,.pick,.seg>*');
    if (e.pointerType === 'mouse' && t && !(e.relatedTarget instanceof Node && t.contains(e.relatedTarget))) SFX.tick();
  });
  life.on<KeyboardEvent>(document, 'keydown', (e) => {
    if (tEl(e)?.matches('input,textarea') && e.key.length === 1) SFX.key();
  });
  life.on(
    document,
    'toggle',
    (e) => {
      const t = e.target;
      if (t instanceof HTMLDetailsElement) (t.open ? SFX.slideUp : SFX.slideDown)();
    },
    { capture: true },
  );
  life.on(
    document,
    'click',
    (e) => {
      if (tEl(e)?.closest('[data-act=check],[data-cmd=gcheck]')) SFX.drum();
    },
    { capture: true },
  );

  const fx = createFx(b, audio);
  const { say } = createRechti(b, audio);
  const popups = createPopups(b, audio, fx, say);
  setupReactions(b, audio, fx, say, popups);
  setupDeco(b, audio, fx, say);
  setupTV(b, audio);

  /* ── Sound and music buttons ── */
  const ctl = need('.c-ctl');
  insert(life, ctl, 'beforeend', '<button id="c-mus" aria-label="Musik an/aus">🎵</button>');
  const musBtn = need('#c-mus');
  const musLbl = () => {
    const m = audio.musEnabled();
    musBtn.style.opacity = m ? '1' : '0.4';
    musBtn.setAttribute('aria-pressed', String(m));
  };
  musLbl();
  musBtn.onclick = () => {
    audio.toggleMus();
    musLbl();
  };
  life.on(sndBtn, 'click', () => {
    b.state.snd = !b.state.snd;
    pset('chaos.sound', b.state.snd ? '1' : '0');
    applyLevel();
    if (b.state.snd) {
      audio.ding();
      audio.startMus();
    } else {
      audio.stopMus();
      try {
        speechSynthesis.cancel();
      } catch {}
    }
  });
  life.on(
    window,
    'pointerdown',
    () => {
      if (L >= 9) audio.startMus();
    },
    { passive: true },
  );
  life.on(document, 'visibilitychange', () => {
    if (document.hidden) audio.stopMus();
    else if (L >= 9) audio.startMus();
  });

  /* Safety net: on stop, remove everything the chaos layer recognisably created */
  life.onStop(() => {
    for (const e of document.querySelectorAll('.c-bubble,.c-big,.c-rain,.c-fly,.c-trail,.c-pow,.c-cookie,.chaos-gif'))
      e.remove();
    $c('.c-visits')?.remove();
  });
}
