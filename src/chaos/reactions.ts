/* ── Reaktionen auf die App (nur beobachten, nicht eingreifen) ──
   Richtig: Konfetti, riesige Wörter, Glockenspiel, Aura. Falsch: Wackeln, Posaune, Emoji-Regen. */
import { GIF } from './assets';
import type { Audio } from './audio';
import type { Base } from './context';
import type { Fx } from './fx';
import { card, type Popups } from './popups';
import type { Say } from './rechti';
import { pset } from './storage';
import { $c, L, pk } from './util';

const GOOD = ['RICHTIG!!!', 'MEGA!', 'GENIAL!', 'FAKTASTISCH!', 'BINOMISCH!', 'x²-TASTISCH!', 'KLAMMERHAFT!', 'WOW!!!'];
const BAD = ['NÖÖÖ!', 'UPSI!', 'AUTSCH!', 'FAST!', 'HMMM…'];
const SAY_OK = [
  'Ich wusste es! Ich wusste es!!! 🥳',
  'Meine Teilflächen kribbeln vor Freude!',
  'Das war so schön, ich muss mich kurz hinlegen.',
  'Klammer-Profi am Werk! 🔧',
];
const SAY_NO = [
  'Kein Problem! Auch Rechtecke irren sich. Ich war mal ein Dreieck.',
  'Tipp: mal UND plus prüfen! 🧐',
  'Fehler sind nur Faktoren auf dem Weg zum Erfolg.',
];

/** Aura-Anzeige im TV: «+1’234» bzw. «-50». */
export const auraText = (a: number): string => (a >= 0 ? '+' : '') + a.toLocaleString('de-CH');

export function setupReactions(b: Base, audio: Audio, fx: Fx, say: Say, popups: Popups): void {
  const { life, state } = b;
  const { SFX, ding, trombone, fanfare, speak, tone } = audio;
  const { burst, big, rain, fireworks } = fx;
  let streak = 0;

  function aura(d: number): void {
    state.aura += d;
    pset('chaos.aura', state.aura);
    const e = $c('#c-aura');
    if (e) {
      e.textContent = auraText(state.aura);
      e.animate([{ transform: 'scale(1.6)' }, { transform: 'scale(1)' }], {
        duration: 400,
        easing: 'cubic-bezier(.34,1.8,.64,1)',
      });
    }
  }
  function good(el?: Element): void {
    const bb = (el || document.body).getBoundingClientRect();
    burst(bb.left + Math.min(bb.width, 400) / 2, bb.top + 20, 110);
    big(pk(GOOD));
    ding();
    SFX.coin();
    streak++;
    aura(100 * streak);
    if (streak % 3 === 0) {
      life.timeout(() => {
        SFX.airhorn();
        big(streak + 'ER-SERIE!!!');
      }, 450);
      speak(pk(['Sheesh! ' + streak + ' in Folge!', 'Absolut goated!', 'Sigma-Faktorisierer!']));
    } else speak(pk(['Sheesh!', 'Sigma!', 'Rizz!', 'Goated!', 'Mega!']));
    if (Math.random() < 0.6) say(pk(SAY_OK), 3600);
  }
  function bad(): void {
    const main = () => $c('.main');
    main()?.classList.remove('shake');
    void main()?.offsetWidth;
    main()?.classList.add('shake');
    life.timeout(() => main()?.classList.remove('shake'), 500);
    big(pk(BAD), true);
    SFX.boom();
    life.timeout(() => pk([trombone, SFX.quack, trombone])(), 350);
    streak = 0;
    aura(-50);
    speak(pk(['Bruh.', 'Nein, Digga.', 'Kein Aura.', 'Oof.']));
    rain(['😭', '💀', '🙈', '❌'], 14);
    if (Math.random() < 0.5) say(pk(SAY_NO), 3800);
  }

  const GI = new Map<string | undefined, string>();
  life.observe(
    (ms) => {
      let fbSeen = false;
      for (const m of ms) {
        const tg = m.target;
        if (
          m.type === 'attributes' &&
          tg instanceof Element &&
          tg.id === 'fb' &&
          !fbSeen &&
          tg.classList.contains('in') &&
          !(m.oldValue || '').includes(' in')
        ) {
          fbSeen = true;
          const c = tg.classList;
          if (c.contains('f-ok')) good(tg);
          else if (c.contains('f-no')) bad();
          else if (c.contains('f-hint') && L >= 5) tone(660, 0, 0.1, 'sine', 0.06, 990);
        }
        if (m.type === 'childList')
          for (const n of m.addedNodes) {
            if (!(n instanceof HTMLElement)) continue;
            if (n.matches('li.gi') && m.removedNodes.length === 1) {
              const st = n.classList.contains('g-ok') ? 'ok' : n.classList.contains('g-no') ? 'no' : '',
                fbt = $c('.gi-fb', n)?.textContent,
                key = n.dataset.n + '|' + fbt,
                prev = GI.get(n.dataset.n);
              GI.set(n.dataset.n, key);
              if (prev !== key) {
                if (st === 'ok' && fbt?.includes('Richtig')) good(n);
                else if (st === 'no') bad();
              }
            }
            if (n.matches('.toast') && n.textContent?.includes('Tagesziel')) {
              fireworks(8);
              fanfare();
              SFX.kaching();
              big('TAGESZIEL!!!');
            }
          }
        if (m.type === 'childList' && tg instanceof HTMLElement && tg.id === 'stage') {
          const t = tg.textContent || '';
          if (/geschafft!/.test(t) && !tg.dataset.cel) {
            tg.dataset.cel = '1';
            life.timeout(() => {
              fireworks(10);
              fanfare();
              SFX.airhorn();
              speak('Skibidi! Stufe geschafft!');
              big('GESCHAFFT!!!');
              rain(['🏆', '⭐', '🎉', '🥳'], 30);
              popups.popup(
                card(
                  `<img src="${GIF.x2}" alt="" width="96" height="96"><h2>STUFE GESCHAFFT!!!</h2><p>Rechti ist so stolz, dass er gleich zwei Teilflächen grösser geworden ist.</p><div class="acts2"><button class="b1" data-close>Ich bin die Grösste / der Grösste</button></div>`,
                ),
              );
            }, 250);
          } else if (!/geschafft!/.test(t)) delete tg.dataset.cel;
        }
      }
    },
    document.body,
    { subtree: true, childList: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true },
  );
  life.onStop(() => {
    $c('.main')?.classList.remove('shake');
    const st = $c('#stage');
    if (st) delete st.dataset.cel;
  });
}
