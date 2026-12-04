/* ── Popups, Witz-Toasts, Patchnotes, Keks-Banner ──
   Popups warten, solange getippt wird oder ein App-Dialog offen ist. Esc schliesst (natives <dialog>). */
import { KNOWN_ISSUES, PATCHNOTES, VERSION } from '../content/patchnotes';
import { GIF } from './assets';
import type { Audio } from './audio';
import type { Base } from './context';
import type { Fx } from './fx';
import type { Say } from './rechti';
import { MEMO, pget, pset } from './storage';
import { $c, $$c, busy, L, mk, need, pk, r } from './util';

const PUNS = [
  '🔥 Du bist on fire! (Wahrscheinlich.)',
  '📢 Neu: Klammern jetzt auch in Bunt!',
  '🧮 3 von 5 Rechtecken empfehlen diese Seite.',
  '🍪 Ein Keks wurde faktorisiert: 🍪 = (🍪)(🍪)',
  '📈 Deine Motivation steigt quadratisch!',
  '⏰ Erinnerung: (x + 1)² ist nicht x² + 1!!!',
  '🎵 Klammer auf, Klammer zu, Faktorisieren, das kannst du!',
];
const ERRS98 = [
  'Fehler 404: Variable <b>x</b> nicht gefunden. Wurde sie faktorisiert?',
  'Die Klammer «(» wurde unerwartet geöffnet und weigert sich zu schliessen.',
  'Zu viele Binome im Arbeitsspeicher. Bitte eins ausmultiplizieren.',
  'Ein schwerwiegender Fehler ist aufgetreten: 3 + 4 ≠ 12. Gut so.',
];

type Bind = (d: HTMLDialogElement) => void;
export const card = (inner: string): string =>
  `<div class="c-card"><button class="c-x" aria-label="Schliessen">✕</button>${inner}</div>`;

export type Popups = ReturnType<typeof createPopups>;

export function createPopups(b: Base, audio: Audio, fx: Fx, say: Say) {
  const { life } = b;
  const { SFX, tone, ding, fanfare } = audio;
  const { burst, fireworks, rain } = fx;

  /* Witz-Toasts (im Toast-Stapel der App) */
  function ctoast(t: string): void {
    if (L < 5) return;
    const box = $c('#toasts');
    if (!box) return;
    const e = mk('div', 'toast');
    e.innerHTML = `<span>${t}</span>`;
    box.append(life.add(e));
    life.timeout(() => {
      e.classList.add('out');
      life.timeout(() => life.remove(e), 220);
    }, 4200);
  }
  life.interval(() => {
    if (!busy() && !document.hidden && Math.random() < L / 12) ctoast(pk(PUNS));
  }, 38000);

  /* Popup-Warteschlange */
  const dlg = need<HTMLDialogElement>('#c-dlg');
  const queue: { html: string; onBind?: Bind }[] = [];
  let lastPop = 0;
  function popup(html: string, onBind?: Bind): void {
    queue.push({ html, onBind });
    drain();
  }
  /* Popups warten auch, solange gerade geklickt oder getippt wird (letzte Eingabe vor < 1.5 s),
     damit sie nicht mitten in eine Bedienung springen. */
  let lastInput = 0;
  const markInput = () => (lastInput = Date.now());
  life.on(window, 'pointerdown', markInput, { capture: true, passive: true });
  life.on(window, 'keydown', markInput, { capture: true, passive: true });
  function drain(): void {
    if (!queue.length || dlg.open || !life.running) return;
    if (busy() || Date.now() - lastInput < 1500) {
      life.timeout(drain, 2500);
      return;
    }
    const item = queue.shift();
    if (!item) return;
    const { html, onBind } = item;
    dlg.innerHTML = html;
    dlg.showModal();
    SFX.slideUp();
    lastPop = Date.now();
    const x = $c<HTMLElement>('.c-x', dlg);
    let dodges = L >= 7 ? 2 : 0;
    if (x) {
      x.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || dodges <= 0) return;
        dodges--;
        x.style.right = 'auto';
        x.style.left = r(10, 80) + '%';
        x.style.top = r(10, 70) + '%';
        tone(900, 0, 0.08, 'square', 0.04, 1400);
      });
      x.addEventListener('click', () => dlg.close());
    }
    for (const bt of $$c('[data-close]', dlg)) bt.addEventListener('click', () => dlg.close());
    onBind?.(dlg);
    ($c<HTMLElement>('.b1', dlg) || $c<HTMLElement>('button', dlg))?.focus();
  }
  life.on(dlg, 'close', () => {
    SFX.slideDown();
    life.timeout(drain, 900);
  });
  life.on(dlg, 'click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  life.onStop(() => {
    queue.length = 0;
    try {
      if (dlg.open) dlg.close();
    } catch {}
  });

  /** Ersetzt den Karteninhalt und verdrahtet den Schliessen-Knopf neu. */
  function swap(d: HTMLDialogElement, html: string): void {
    need('.c-card', d).innerHTML = html;
    need('[data-close]', d).onclick = () => d.close();
    need('.b1', d).focus();
  }

  /* Patchnotes (Daten aus src/content/patchnotes.ts) */
  function notesPopup(): void {
    const sec = PATCHNOTES.map(
      ([v, t, items], i) =>
        `<section${i === 0 ? ' class="now"' : ''}><h3><span>v${v}</span>${t}${i === 0 ? ' <em>NEU</em>' : ''}</h3><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></section>`,
    ).join('');
    const known = `<section><h3><span>?</span>Bekannt</h3><ul>${KNOWN_ISSUES.map((x) => `<li>${x}</li>`).join('')}</ul></section>`;
    popup(
      `<div class="c-card c-notes"><button class="c-x" aria-label="Schliessen">✕</button><img src="${GIF.neu}" alt="" width="80" height="56"><h2>PATCHNOTES v${VERSION}</h2><p>Was ist neu? <b>ALLES.</b> 🔥</p><div class="c-pn" tabindex="0" aria-label="Änderungen">${sec}${known}</div><div class="acts2"><button class="b1" data-close>LOS GEHT’S!!!</button></div></div>`,
      () => {
        life.timeout(() => SFX.airhorn(), 200);
      },
    );
  }
  if (pget('chaos.notes') !== VERSION) {
    life.timeout(() => {
      notesPopup();
      pset('chaos.notes', VERSION);
    }, 500);
  }

  function visitorPopup(): void {
    popup(
      card(
        `<img src="${GIF.wow}" alt="" width="140" height="60"><h2>Herzlichen Glückwunsch!!!</h2><p>Du bist der</p><div class="c-count" id="c-cnt">0</div><p>Besucher dieser Faktorisier-Seite!!! 🎉🎉🎉</p><div class="acts2"><button class="b1" id="c-prize">Preis abholen!!!</button><button class="b2" data-close>Nein danke, ich hasse Preise</button></div>`,
      ),
      (d) => {
        let n = 0;
        const el = need('#c-cnt', d),
          iv = life.interval(() => {
            n = Math.min(1000000, n + Math.ceil((1000000 - n) / 6) + 1);
            el.textContent = n.toLocaleString('de-CH');
            if (n >= 1000000) life.clearInterval(iv);
          }, 45);
        need('#c-prize', d).onclick = () => {
          fanfare();
          fireworks(4);
          swap(
            d,
            `<img src="${GIF.x2}" alt="" width="96" height="96"><h2>Dein Preis:</h2><p style="font-size:22px"><b>x² + 2x + 1 = (x + 1)²</b></p><p>Gern geschehen. Einlösbar in jeder Mathestunde.</p><div class="acts2"><button class="b1" data-close>Juhuuu!</button></div>`,
          );
        };
      },
    );
  }
  function newsletterPopup(): void {
    popup(
      card(
        `<img src="${GIF.mail}" alt="" width="64" height="64"><h2>Der Quadratzahlen-Newsletter</h2><p>Jeden Tag eine neue Quadratzahl direkt in dein Postfach! Heute: <b>49</b>. Morgen: ??? 😱</p><form id="c-nl"><input type="email" placeholder="deine@mail.ch" aria-label="E-Mail" required autocomplete="off"><div class="acts2"><button class="b1" type="submit">Abonnieren!!!</button><button class="b2" type="button" data-close>Nein, ich mag keine Zahlen</button></div></form>`,
      ),
      (d) => {
        need<HTMLFormElement>('#c-nl', d).onsubmit = (e) => {
          e.preventDefault();
          ding();
          burst(innerWidth / 2, innerHeight / 2, 80);
          swap(
            d,
            `<h2>Danke!!!</h2><p>Spoiler für morgen: <b>64</b>. Übermorgen: <b>81</b>. Wir haben ein System.</p><p style="font-size:13px;color:#7d8ba0">(Es wurde nichts verschickt. Das hier ist nur ein Witz.)</p><div class="acts2"><button class="b1" data-close>Cool</button></div>`,
          );
        };
      },
    );
  }
  function idlePopup(): void {
    popup(
      card(
        `<img src="${GIF.rechti}" alt="" width="110" height="110"><h2>Bist du noch da?</h2><p>Rechti wird langsam traurig. Seine Teilflächen verblassen schon. 😢</p><div class="acts2"><button class="b1" data-close>Ja! Ich faktorisiere!</button></div>`,
      ),
      (d) =>
        need('.b1', d).addEventListener('click', () => {
          burst(innerWidth - 60, innerHeight - 60, 60);
          say('JUHUU! 🥳');
        }),
    );
  }
  function exitPopup(): void {
    popup(
      card(
        `<img src="${GIF.neu}" alt="" width="80" height="56"><h2>WAAARTE!!! 🚨</h2><p>Du hast noch nicht alle Binome gesehen! Es gibt unendlich viele!!!</p><div class="acts2"><button class="b1" data-close>Okay, ich bleibe</button><button class="b2" id="c-go">Ich muss wirklich gehen</button></div>`,
      ),
      (d) => {
        need('#c-go', d).onclick = () =>
          swap(
            d,
            `<h2>Na gut 😭</h2><p>Hier, ein Abschiedsbinom für unterwegs:</p><p style="font-size:22px"><b>(x + 1)(x − 1) = x² − 1</b></p><div class="acts2"><button class="b1" data-close>Danke, Rechti</button></div>`,
          );
      },
    );
  }
  function win98(): void {
    popup(
      `<div class="c-win98" role="alertdialog"><div class="tt"><span>Faktorisier-Explorer</span><button class="c-x98" data-close aria-label="Schliessen">✕</button></div><div class="bd"><b aria-hidden="true">⚠️</b><div>${pk(ERRS98)}</div></div><div class="bt"><button class="b1" data-close>OK</button><button data-close>Abbrechen</button><button data-close>Ignorieren</button></div></div>`,
    );
  }

  /* Planung */
  life.timeout(() => {
    if (L >= 7) visitorPopup();
  }, 7000);
  life.on(need('#c-pn'), 'click', () => notesPopup());
  life.timeout(() => {
    if (L >= 7) newsletterPopup();
  }, 55000);
  life.interval(() => {
    if (L >= 9 && !document.hidden && Date.now() - lastPop > 60000) win98();
  }, 95000);
  let idleT = 0;
  const resetIdle = () => {
    life.clear(idleT);
    idleT = life.timeout(() => {
      if (L >= 7 && !document.hidden) idlePopup();
    }, 35000);
  };
  for (const ev of ['pointermove', 'keydown', 'pointerdown']) life.on(window, ev, resetIdle, { passive: true });
  resetIdle();
  let exitT = 0;
  life.on<MouseEvent>(document, 'mouseout', (e) => {
    if (e.relatedTarget || e.clientY > 12 || L < 7 || Date.now() - exitT < 90000) return;
    exitT = Date.now();
    exitPopup();
  });

  /* ── Keks-Banner ── */
  if (L >= 3 && !MEMO.cookie) {
    life.timeout(() => {
      const c = mk('div', 'c-cookie');
      c.setAttribute('role', 'region');
      c.setAttribute('aria-label', 'Keks-Hinweis');
      c.innerHTML = `<span class="ck1" aria-hidden="true">🍪</span><p>Diese Seite verwendet Kekse. Und Klammern. Sehr viele Klammern.</p><button id="ck-a">Alle akzeptieren</button><button class="alt" id="ck-n">Nur notwendige</button><button class="alt" id="ck-f">Kekse faktorisieren</button>`;
      document.body.append(life.add(c));
      const done = () => {
        MEMO.cookie = true;
        c.style.transition = 'transform 400ms ease-in';
        c.style.transform = 'translate(-50%,200%) rotate(-10deg)';
        life.timeout(() => life.remove(c), 420);
      };
      const txt = need('p', c);
      need('#ck-a', c).onclick = (e) => {
        const bb = (e.currentTarget as HTMLElement).getBoundingClientRect();
        rain(['🍪', '🍪', '🍪', '🥠'], 30);
        burst(bb.x + bb.width / 2, bb.y, 50);
        ding();
        done();
      };
      let n = 0;
      const no = need('#ck-n', c);
      no.onclick = () => {
        n++;
        if (n === 1) {
          txt.textContent = 'Alle Kekse sind notwendig. 🍪 Bitte nochmals entscheiden.';
          no.style.transform = `translate(${r(-60, 60)}px,${r(-20, 0)}px) rotate(${r(-10, 10)}deg)`;
        } else done();
      };
      need('#ck-f', c).onclick = () => {
        txt.innerHTML = '<b>🍪 = (🍪)(🍪)</b> … oder doch <b>(🍪)²</b>? Quadrat erkannt! ✨';
        ding();
        life.timeout(done, 2600);
      };
    }, 1200);
  }

  return { popup, notesPopup };
}
