/* ── Deko je Ansicht, Besucherzähler, Tab-Titel, Favicon, Konami-Code ── */
import { GIF } from './assets';
import type { Audio } from './audio';
import type { Base } from './context';
import type { Fx } from './fx';
import { JOKES, type Say } from './rechti';
import { $c, $$c, insert, L, pk, r } from './util';

const ROUTE_SAY: Record<string, string> = {
  uebersicht: 'Ooh, Statistik! Ich liebe Balken. Sie sind wie kleine Rechtecke. 📊',
  training: 'Training! Mein Lieblingsort. Los, los, los! 🏋️',
  generator: 'Arbeitsblätter! Drucken wir 1000 Stück? 🖨️',
  wissen: 'Im Labor kannst du mich dehnen. Aua. Aber lustig! 🧪',
  einstellungen: 'Hier kannst du das Chaos … nein, bitte nicht runterdrehen 🥺',
};
const VIEW: Record<string, string> = {
  Übersicht: 'uebersicht',
  Training: 'training',
  Arbeitsblatt: 'generator',
  Wissen: 'wissen',
  Einstellungen: 'einstellungen',
};
const TITLE_AWAY = '😭 Komm zurück! x² vermisst dich',
  TITLE_BACK = '🎉 Da bist du ja wieder!!!';

export function setupDeco(b: Base, audio: Audio, fx: Fx, say: Say): void {
  const { life } = b;
  const { SFX, fanfare } = audio;

  /* Deko je Ansicht */
  const blinked = new Set<Element>();
  function deco(): void {
    const h1 = $c('.topbar h1');
    const v = VIEW[h1?.textContent ?? ''] || 'uebersicht';
    if (h1 && !h1.nextElementSibling?.classList.contains('chaos-gif') && L >= 3)
      insert(
        life,
        h1,
        'afterend',
        `<img class="chaos-gif" src="${GIF.baustelle}" alt="Im Bau seit 1999" width="176" height="44">`,
      );
    const ft = $c('.side-foot');
    if (ft && !$c('.c-visits'))
      insert(life, ft, 'afterbegin', `<div class="c-visits">Besucher <b id="c-vis">0001337</b></div>`);
    $$c('.next .note, .kp-l').forEach((e) => {
      if (L >= 9 && Math.random() < 0.3) {
        e.classList.add('blink');
        blinked.add(e);
      }
    });
    if (L >= 5) life.timeout(() => say(ROUTE_SAY[v] || pk(JOKES), 3800), 500);
  }
  let lastH1 = '';
  life.observe(
    () => {
      const h = $c('.topbar h1')?.textContent || '';
      if (h !== lastH1) {
        lastH1 = h;
        life.timeout(deco, 0);
        SFX.whoosh();
        if (h === 'Arbeitsblatt') life.timeout(SFX.modem, 200);
      }
    },
    $c('#main'),
    { childList: true },
  );
  life.timeout(() => {
    lastH1 = $c('.topbar h1')?.textContent || '';
    deco();
  }, 50);
  life.interval(() => {
    const e = $c('#c-vis');
    if (e) e.textContent = String(+(e.textContent || 0) + Math.floor(r(1, 9))).padStart(7, '0');
  }, 2000);
  life.onStop(() => {
    for (const e of blinked) e.classList.remove('blink');
    blinked.clear();
  });

  /* Tab-Titel */
  let realTitle = document.title;
  life.on(document, 'visibilitychange', () => {
    if (L < 3) return;
    if (document.hidden) {
      realTitle = document.title;
      document.title = TITLE_AWAY;
    } else {
      document.title = TITLE_BACK;
      life.timeout(() => (document.title = realTitle), 2200);
    }
  });
  life.onStop(() => {
    if (document.title === TITLE_AWAY || document.title === TITLE_BACK) document.title = realTitle;
  });

  /* Favicon: wechselt Farbe und Zeichen (700 ms, also langsamer als 1× pro Sekunde blinken) */
  const orig = [...document.head.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')];
  const fav = document.createElement('link');
  fav.rel = 'icon';
  document.head.append(life.add(fav));
  const fc = document.createElement('canvas');
  fc.width = fc.height = 64;
  const fx2 = fc.getContext('2d');
  let fi = 0;
  life.interval(() => {
    if (L < 9 || !fx2) return;
    fi++;
    fx2.clearRect(0, 0, 64, 64);
    fx2.fillStyle = `hsl(${(fi * 40) % 360},90%,55%)`;
    fx2.beginPath();
    fx2.arc(32, 32, 30, 0, 7);
    fx2.fill();
    fx2.fillStyle = '#fff';
    fx2.font = 'italic 700 34px serif';
    fx2.textAlign = 'center';
    fx2.textBaseline = 'middle';
    fx2.fillText(['x²', '+', '·', '='][fi % 4] as string, 32, 34);
    fav.href = fc.toDataURL();
  }, 700);
  life.onStop(() => {
    fav.remove();
    // Ursprüngliches Favicon neu einhängen, damit der Browser es wieder anzeigt
    for (const l of orig) if (l.isConnected) document.head.append(l);
  });

  /* Konami-Code: Ultra-Disco */
  const KON = [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'b',
    'a',
  ];
  let kp = 0;
  life.on<KeyboardEvent>(window, 'keydown', (e) => {
    kp = e.key === KON[kp] ? kp + 1 : e.key === KON[0] ? 1 : 0;
    if (kp === KON.length) {
      kp = 0;
      fx.big('ULTRA-DISCO');
      fx.fireworks(14);
      fanfare();
      fx.rain(['🪩', '🕺', '💃', '✨', 'x²'], 50);
      document.body.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], {
        duration: 1400,
        easing: 'cubic-bezier(.65,0,.35,1)',
      });
    }
  });
}
