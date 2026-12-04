import type { Level, Task } from '../types';
import { app } from '../app/state';
import { MK, head } from '../content/merk';
import { num, pairsOf, prod, tri } from '../core/algebra';
import { checkProd, judge, probeTxt } from '../core/check';
import { VARS } from '../core/constants';
import { $, $$, $in } from '../core/dom';
import { M, T } from '../core/format';
import { pick, pr, rnd, shuffle } from '../core/rng';
import { E } from './errors';
import { acts, fb, report } from './session';
import { CK, ic } from '../ui/icons';
import { fullLab, paint, rect } from '../ui/rect';

export const NAMES = ['Mia', 'Luca', 'Elif', 'Noah', 'Sara', 'Jonas', 'Lea', 'Arian'];
/** Typisiert eine Stufe; `this` in den Methoden kennt auch die Hilfsmethoden der Stufe. */
function defineLevel<X = object>(l: Level & X & ThisType<Level & X>): Level & X {
  return l;
}

const LEVELS = [
  defineLevel<{ upd(t: Task): void }>({
    name: 'Das Bild',
    title: 'Rechteck rückwärts',
    help: head + MK.merksatz + MK.bild,
    gen(i) {
      const [p, q] = i < 2 ? pr(1, 5) : i < 4 ? pr(2, 8) : pr(3, 9);
      return { v: i < 3 ? 'x' : pick(VARS), p, q, b: p + q, c: p * q, given: i < 2 };
    },
    view(t) {
      const v = t.v;
      return `<p class="q">Die Fläche ist ${M('A = ' + tri(v, t.b, t.c))}. Wie lang sind die Seiten des Rechtecks?</p>${t.given ? `<p class="note">Die Breite ist schon gegeben. Finde die Höhe.</p>` : ''}<div class="l2c"><div class="pic" id="pic1"></div><div><div class="ans"><label for="w1">Breite: ${T(v)} +</label><input id="w1" class="short" inputmode="numeric" autocomplete="off"${t.given ? ` value="${t.p}" readonly` : ''}></div><div class="ans"><label for="h1">Höhe: ${T(v)} +</label><input id="h1" class="short" inputmode="numeric" autocomplete="off"></div><div class="live" id="live1" aria-live="polite"></div></div></div>`;
    },
    bind(t) {
      const f = () => this.upd(t);
      $('#w1').oninput = f;
      $('#h1').oninput = f;
      f();
    },
    upd(t) {
      const v = t.v,
        w = num($in('#w1').value),
        h = num($in('#h1').value);
      paint(
        $('#pic1'),
        rect(v, w, h, {
          aria: `Rechteck: Breite ${v} + ${w ?? '?'}, Höhe ${v} + ${h ?? '?'}`,
          lab: {
            g: v + '²',
            p: h != null ? h + v : '?',
            l: w != null ? w + v : '?',
            o: w != null && h != null ? String(w * h) : '?',
          },
        }),
      );
      if (w == null || h == null) {
        $('#live1').innerHTML = `Streifen zusammen: soll ${M(t.b + v)}<br>Kleines Rechteck: soll ${t.c}`;
        return;
      }
      const Sm = w + h,
        P = w * h;
      $('#live1').innerHTML =
        `Streifen: ${M(`${w}${v} + ${h}${v} = ${Sm}${v}`)} ${Sm === t.b ? `<span class="y">${CK}</span>` : `<span class="n">soll ${T(t.b + v)}</span>`}<br>Kleines Rechteck: ${M(`${w} · ${h} = ${P}`)} ${P === t.c ? `<span class="y">${CK}</span>` : `<span class="n">soll ${t.c}</span>`}`;
    },
    check(t) {
      const v = t.v,
        w = num($in('#w1').value),
        h = num($in('#h1').value);
      if (w == null || h == null) return report(false, 'Trage beide Seitenlängen als ganze Zahl ein.', true);
      if (w + h === t.b && w * h === t.c)
        return report(
          true,
          `<p><span class="ok">Genau!</span> Die Seiten sind ${M(`${v} + ${w}`)} und ${M(`${v} + ${h}`)}.</p><p>${M(tri(v, t.b, t.c))} = ${M(prod(v, w, h))}</p>`,
        );
      if (w * h === t.c) {
        E('summe');
        return report(
          false,
          `Das kleine Rechteck passt, aber die Streifen ergeben zusammen ${M(w + h + v)} statt ${M(t.b + v)}.`,
        );
      }
      if (w + h === t.b) {
        E('produkt');
        return report(false, `Die Streifen passen, aber das kleine Rechteck ist ${w} · ${h} = ${w * h} statt ${t.c}.`);
      }
      E('beide');
      report(
        false,
        `Beide Bedingungen stimmen noch nicht. Das kleine Rechteck muss ${t.c} gross sein, die Streifen zusammen ${M(t.b + v)}.`,
      );
    },
    sol(t) {
      $in('#w1').value = String(t.p);
      $in('#h1').value = String(t.q);
      this.upd(t);
      return `Die Seiten sind ${M(`${t.v} + ${t.p}`)} und ${M(`${t.v} + ${t.q}`)}: ${t.p} · ${t.q} = ${t.c} und ${t.p} + ${t.q} = ${t.b}.`;
    },
  }),
  defineLevel<{ phase2(t: Task, msg: string): void }>({
    name: 'Zerlegen',
    title: 'Alle Zerlegungen finden',
    help: head + MK.system + MK.tabelle + MK.teiler,
    gen(i) {
      const c = pick(
          [
            [12, 18, 20],
            [24, 28, 30],
            [36, 32, 40],
            [48, 42, 60],
            [72, 100, 64],
          ][i],
        ),
        all = pairsOf(c),
        mid = all.length > 2 ? all.slice(1) : all,
        tg = pick(mid);
      return { v: 'x', c, all, b: tg[0] + tg[1], tg, rows: i < 2 ? all.length : 6, first: i < 2, phase: 1 };
    },
    view(t) {
      let r = '';
      for (let j = 0; j < t.rows; j++)
        r += `<tr><td><input id="a${j}" inputmode="numeric" autocomplete="off" aria-label="Faktor 1, Zeile ${j + 1}"${j === 0 && t.first ? ' value="1"' : ''}></td><td>·</td><td><input id="b${j}" inputmode="numeric" autocomplete="off" aria-label="Faktor 2, Zeile ${j + 1}"></td><td>= ${t.c}</td><td><input id="s${j}" inputmode="numeric" autocomplete="off" aria-label="Summe, Zeile ${j + 1}"></td></tr>`;
      return `<p class="q">Zerlege <b>${t.c}</b> systematisch in zwei Faktoren. Notiere jeweils auch die Summe.</p><p class="note">${t.first ? `Es gibt genau ${t.rows} Zerlegungen. Beginne mit 1.` : 'Nicht alle Zeilen müssen voll werden.'}</p><div style="overflow-x:auto"><table class="zt"><tr><th>Faktor</th><th></th><th>Faktor</th><th></th><th>Summe</th></tr>${r}</table></div><div id="ph2"></div>`;
    },
    noCheck: (t) => t.phase === 2,
    check(t) {
      const seen = new Set();
      let err = null;
      for (let j = 0; j < t.rows; j++) {
        const A = $in('#a' + j),
          B = $in('#b' + j),
          Sx = $in('#s' + j),
          a = num(A.value),
          b = num(B.value),
          s = num(Sx.value);
        [A, B, Sx].forEach((e) => e.classList.remove('good', 'bad'));
        if (!A.value.trim() && !B.value.trim() && !Sx.value.trim()) continue;
        if (a == null || b == null) {
          err = err || `Zeile ${j + 1}: Fülle beide Faktoren aus.`;
          [A, B].forEach((e) => e.classList.add('bad'));
          continue;
        }
        if (a * b !== t.c) {
          err = err || `Zeile ${j + 1}: ${a} · ${b} = ${a * b}, nicht ${t.c}.`;
          [A, B].forEach((e) => e.classList.add('bad'));
          continue;
        }
        const k = Math.min(a, b) + '·' + Math.max(a, b);
        if (seen.has(k)) {
          err = err || `Zeile ${j + 1}: Diese Zerlegung hast du schon. Die Reihenfolge ist egal.`;
          [A, B].forEach((e) => e.classList.add('bad'));
          continue;
        }
        seen.add(k);
        [A, B].forEach((e) => e.classList.add('good'));
        if (s !== a + b) {
          err = err || `Zeile ${j + 1}: Die Summe von ${a} und ${b} stimmt noch nicht.`;
          Sx.classList.add('bad');
          continue;
        }
        Sx.classList.add('good');
      }
      if (err) {
        E('zerlegung');
        return report(false, err);
      }
      const miss = t.all.length - seen.size;
      if (miss > 0) {
        E('unvollst');
        return report(
          false,
          `Alle Zeilen stimmen. Es fehlt aber noch ${miss === 1 ? 'eine Zerlegung' : miss + ' Zerlegungen'}. Prüfe der Reihe nach, ob ${t.c} durch 1, 2, 3, 4, … teilbar ist. Wenn sich die Faktoren treffen, hast du alle.`,
        );
      }
      this.phase2(t, `<span class="ok">Super, du hast alle ${t.all.length} Zerlegungen!</span> Jetzt Teil 2.`);
    },
    phase2(t, msg) {
      t.phase = 2;
      $('#ph2').innerHTML =
        `<p class="q" style="margin-top:14px">Welche Zerlegung passt zu ${M(tri('x', t.b, t.c))}?</p><div class="row">${t.all.map((p, j) => `<button class="pick" data-act="pick" data-j="${j}">${p[0]} · ${p[1]}</button>`).join('')}</div>`;
      fb(msg, 'hint');
      acts();
    },
    click(el, t) {
      if (el.dataset.act !== 'pick' || app.S!.solved) return;
      const [a, b] = t.all[+el.dataset.j!];
      if (a + b === t.b) {
        el.classList.add('right');
        return report(
          true,
          `<p><span class="ok">Richtig!</span> ${a} · ${b} = ${t.c} und ${a} + ${b} = ${t.b}.</p><p>${M(tri('x', t.b, t.c))} = ${M(prod('x', a, b))}</p>`,
        );
      }
      el.classList.add('wrong');
      E('summe');
      report(false, `${a} + ${b} = ${a + b}. Gesucht ist die Zerlegung mit der Summe ${t.b}, der mittleren Zahl.`);
    },
    sol(t) {
      if (t.phase === 1) {
        for (let j = 0; j < t.rows; j++) {
          const p = t.all[j];
          $in('#a' + j).value = String(p ? p[0] : '');
          $in('#b' + j).value = String(p ? p[1] : '');
          $in('#s' + j).value = String(p ? p[0] + p[1] : '');
        }
        this.phase2(t, '');
      }
      const j = t.all.findIndex((p) => p[0] + p[1] === t.b);
      $$('.pick')[j].classList.add('right');
      return `Alle Zerlegungen von ${t.c}: ${t.all.map((p) => p[0] + ' · ' + p[1]).join(', ')}. Passend ist ${t.all[j][0]} · ${t.all[j][1]}, denn die Summe ist ${t.b}: ${M(tri('x', t.b, t.c))} = ${M(prod('x', ...t.all[j]))}`;
    },
  }),
  defineLevel<{ upd(t: Task): void }>({
    name: 'Der Trick',
    title: 'Produkt-Summen-Trick',
    help: head + MK.trick + MK.tabelle,
    gen(i) {
      const P = [() => pr(1, 5), () => pr(2, 7), () => pr(2, 9), () => pr(4, 9), () => [rnd(2, 5), rnd(11, 15)]][i]();
      return { v: i < 2 ? 'x' : pick(['x', ...VARS]), p: P[0], q: P[1], b: P[0] + P[1], c: P[0] * P[1] };
    },
    view(t) {
      return `<p class="q">Finde die zwei Zahlen und schreibe den Term als Produkt.</p><div class="term">${M(tri(t.v, t.b, t.c))}</div><div class="ans"><label for="p3">Zahl 1:</label><input id="p3" class="short" inputmode="numeric" autocomplete="off"><label for="q3" style="margin-left:8px">Zahl 2:</label><input id="q3" class="short" inputmode="numeric" autocomplete="off"></div><div class="live" id="live3" aria-live="polite"></div>`;
    },
    bind(t) {
      const f = () => this.upd(t);
      $('#p3').oninput = f;
      $('#q3').oninput = f;
      f();
    },
    upd(t) {
      const v = t.v,
        p = num($in('#p3').value),
        q = num($in('#q3').value);
      if (p == null || q == null) {
        $('#live3').innerHTML = `<b>mal</b> gerechnet: soll ${t.c}<br><b>plus</b> gerechnet: soll ${t.b}`;
        return;
      }
      $('#live3').innerHTML =
        `<b>mal:</b> ${p} · ${q} = ${p * q} ${p * q === t.c ? `<span class="y">${CK}</span>` : `<span class="n">soll ${t.c}</span>`}<br><b>plus:</b> ${p} + ${q} = ${p + q} ${p + q === t.b ? `<span class="y">${CK}</span>` : `<span class="n">soll ${t.b}</span>`}<br>Produkt: ${M(tri(v, t.b, t.c))} = ${M(prod(v, p, q))}`;
    },
    check(t) {
      const p = num($in('#p3').value),
        q = num($in('#q3').value);
      if (p == null || q == null) return report(false, 'Trage beide Zahlen ein.', true);
      const J = judge(p, q, t.b, t.c);
      if (J.ok)
        return report(true, `<p><span class="ok">Richtig!</span> ${M(tri(t.v, t.b, t.c))} = ${M(prod(t.v, p, q))}</p>`);
      report(false, J.msg);
    },
    sol(t) {
      $in('#p3').value = String(t.p);
      $in('#q3').value = String(t.q);
      this.upd(t);
      return `${t.p} · ${t.q} = ${t.c} und ${t.p} + ${t.q} = ${t.b}. Also ${M(tri(t.v, t.b, t.c))} = ${M(prod(t.v, t.p, t.q))}`;
    },
  }),
  defineLevel<{ why(t: Task): string }>({
    name: 'Quadrat',
    title: 'Quadrat erkennen',
    help: head + MK.quadrat + MK.trick,
    gen(i) {
      const type = ['sq', 'no1', 'sq', 'no2', 'sq'][i],
        v = i < 2 ? 'x' : pick(['x', ...VARS]);
      if (type === 'sq') {
        const a = i < 2 ? rnd(2, 5) : i < 4 ? rnd(4, 9) : rnd(7, 12);
        return { v, type, sq: true, a, b: 2 * a, c: a * a };
      }
      if (type === 'no1') {
        const [p, q] = pick([
          [2, 8],
          [1, 9],
          [4, 9],
          [3, 12],
          [1, 16],
          [2, 18],
          [4, 16],
          [1, 25],
        ]);
        return { v, type, sq: false, p, q, b: p + q, c: p * q, a: Math.round(Math.sqrt(p * q)) };
      }
      const a = rnd(4, 9);
      return { v, type, sq: false, p: a - 1, q: a + 1, b: 2 * a, c: a * a - 1, a };
    },
    view(t) {
      return `<p class="q">Ist das Rechteck ein Quadrat? Entscheide zuerst, dann faktorisiere.</p><div class="term">${M(tri(t.v, t.b, t.c))}</div><div class="row" id="s1"><button class="btn ghost" data-act="sq" data-v="1">Ja, ein Quadrat</button><button class="btn ghost" data-act="sq" data-v="0">Nein, kein Quadrat</button></div><div id="s2"></div>`;
    },
    why(t) {
      if (t.type === 'sq')
        return `${t.c} = ${t.a} · ${t.a} ist eine Quadratzahl, und die mittlere Zahl ist doppelt so gross: 2 · ${t.a} = ${t.b}.`;
      if (t.type === 'no1')
        return `${t.c} = ${t.a} · ${t.a} ist zwar eine Quadratzahl, aber 2 · ${t.a} = ${2 * t.a} und nicht ${t.b}.`;
      return `Die Hälfte von ${t.b} ist ${t.a}, aber ${t.a} · ${t.a} = ${t.a * t.a} und nicht ${t.c}. ${t.c} ist keine Quadratzahl.`;
    },
    noCheck: (t) => !t.step2,
    click(el, t) {
      if (el.dataset.act !== 'sq' || t.step2 || app.S!.solved) return;
      const says = el.dataset.v === '1';
      if (says !== t.sq) {
        E('quadrat');
        return report(false, `Schau genau hin: ${this.why(t)}`);
      }
      t.step2 = true;
      $('#s1').innerHTML = `<span class="ok">${t.sq ? 'Ja, ein Quadrat.' : 'Kein Quadrat.'}</span>`;
      const v = t.v;
      $('#s2').innerHTML = t.sq
        ? `<div class="ans"><span class="m">${T(tri(v, t.b, t.c))} = (${T(v)} +</span><input id="a4" class="short" inputmode="numeric" autocomplete="off" aria-label="Zahl in der Klammer"><span>)²</span></div>`
        : `<div class="ans"><span class="m">${T(tri(v, t.b, t.c))} = (${T(v)} +</span><input id="p4" class="short" inputmode="numeric" autocomplete="off" aria-label="Zahl 1"><span>)(${T(v)} +</span><input id="q4" class="short" inputmode="numeric" autocomplete="off" aria-label="Zahl 2"><span>)</span></div>`;
      fb(`<span class="ok">Richtig erkannt!</span> ${this.why(t)} Jetzt faktorisiere.`, 'hint');
      acts();
      $('#s2 input').focus({ preventScroll: true });
    },
    check(t) {
      if (t.sq) {
        const a = num($in('#a4').value);
        if (a == null) return report(false, 'Trage die Zahl ein.', true);
        if (a === t.a)
          return report(
            true,
            `<p><span class="ok">Richtig!</span> ${M(tri(t.v, t.b, t.c))} = ${M(prod(t.v, t.a, t.a))}</p><p>Probe: ${probeTxt(t.v, t.a, t.a)} <span class="ok">${CK}</span></p>`,
          );
        E('quadrat');
        if (a === t.c)
          return report(
            false,
            `In die Klammer kommt nicht ${t.c}, sondern die Zahl, die mit sich selbst ${t.c} ergibt.`,
          );
        if (a === t.b)
          return report(false, `In die Klammer kommt die Hälfte der mittleren Zahl, also die Wurzel aus ${t.c}.`);
        return report(false, `${a} · ${a} = ${a * a}. Gesucht ist die Zahl, die mal sich selbst ${t.c} ergibt.`);
      }
      const p = num($in('#p4').value),
        q = num($in('#q4').value);
      if (p == null || q == null) return report(false, 'Trage beide Zahlen ein.', true);
      const J = judge(p, q, t.b, t.c);
      if (J.ok)
        return report(true, `<p><span class="ok">Richtig!</span> ${M(tri(t.v, t.b, t.c))} = ${M(prod(t.v, p, q))}</p>`);
      report(false, J.msg);
    },
    sol(t) {
      if (!t.step2)
        return `${t.sq ? 'Es ist ein Quadrat.' : 'Es ist kein Quadrat.'} ${this.why(t)} ${M(tri(t.v, t.b, t.c))} = ${M(t.sq ? prod(t.v, t.a, t.a) : prod(t.v, t.p, t.q))}`;
      if (t.sq) $in('#a4').value = String(t.a);
      else {
        $in('#p4').value = String(t.p);
        $in('#q4').value = String(t.q);
      }
      return `${M(tri(t.v, t.b, t.c))} = ${M(t.sq ? prod(t.v, t.a, t.a) : prod(t.v, t.p, t.q))}`;
    },
  }),
  defineLevel<{
    ord: string[];
    ERRT: Record<string, string>;
    claim(t: Task): string;
    probe(t: Task): string;
    explain(t: Task): string;
  }>({
    name: 'Fehlerdetektiv',
    title: 'Fehlerdetektiv',
    help:
      head +
      MK.probe +
      `<h3>So arbeitet ein Fehlerdetektiv</h3><p>Ich prüfe beide Bedingungen des Tricks:</p><ul style="padding-left:1.2em;margin:4px 0"><li>Ergeben die Zahlen <b>mal</b> gerechnet die letzte Zahl?</li><li>Ergeben sie <b>plus</b> gerechnet die mittlere Zahl?</li><li>Steht zwischen den Klammern ein <b>Malpunkt</b>?</li></ul>`,
    ord: [],
    ERRT: {
      direkt: 'Die Zahlen aus dem Term wurden direkt in die Klammern geschrieben.',
      summe: 'Das Produkt stimmt, aber die Summe nicht.',
      produkt: 'Die Summe stimmt, aber das Produkt nicht.',
      plus: 'Zwischen den Klammern steht + statt ·.',
    },
    gen(i) {
      if (i === 0 || this.ord.length < 5) this.ord = shuffle(['direkt', 'summe', 'produkt', 'plus', 'ok']);
      const type = this.ord[i],
        v = i < 2 ? 'x' : pick(['x', ...VARS]);
      let p, q;
      do {
        [p, q] = pr(2, 9);
      } while (pairsOf(p * q).length < 2);
      const b = p + q,
        c = p * q;
      let r = p,
        s = q;
      if (type === 'direkt') {
        r = b;
        s = c;
      }
      if (type === 'summe') {
        const o = pairsOf(c).filter((x) => x[0] + x[1] !== b);
        [r, s] = pick(o);
      }
      if (type === 'produkt') {
        const o = [];
        for (let k = 1; k < b; k++) if (k * (b - k) !== c && k <= b - k) o.push([k, b - k]);
        [r, s] = pick(o);
      }
      return { v, type, p, q, b, c, r, s, name: pick(NAMES), step: 1 };
    },
    claim(t) {
      return t.type === 'plus' ? `(${t.v} + ${t.p}) + (${t.v} + ${t.q})` : prod(t.v, t.r, t.s);
    },
    view(t) {
      return `<p class="q">${t.name} hat faktorisiert:</p><div class="term">${M(tri(t.v, t.b, t.c))} = ${M(this.claim(t))}</div><div class="row" id="step"><button class="btn ghost" data-act="say" data-v="1">Stimmt</button><button class="btn ghost" data-act="say" data-v="0">Stimmt nicht</button><button class="btn quiet s" data-act="probe">Probe zeigen</button></div><div id="pr5"></div>`;
    },
    probe(t) {
      const v = t.v;
      if (t.type === 'plus')
        return `Probe: ${M(this.claim(t))} = ${M(`2${v} + ${t.p + t.q}`)}. Das ist <b>nicht</b> ${M(tri(v, t.b, t.c))}.`;
      const eq = t.r + t.s === t.b && t.r * t.s === t.c;
      return `Probe: ${probeTxt(v, t.r, t.s)}${eq ? ` <span class="ok">${CK}</span>` : `. Das ist <b>nicht</b> ${M(tri(v, t.b, t.c))}.`}`;
    },
    explain(t) {
      const v = t.v,
        n = t.name;
      const w = {
        direkt: `${n} hat ${t.b} und ${t.c} einfach abgeschrieben. Gesucht sind zwei neue Zahlen: mal ${t.c}, plus ${t.b}.`,
        summe: `${t.r} · ${t.s} = ${t.c} stimmt, aber ${t.r} + ${t.s} = ${t.r + t.s} und nicht ${t.b}. ${n} hat die falsche Zerlegung von ${t.c} gewählt.`,
        produkt: `${t.r} + ${t.s} = ${t.b} stimmt, aber ${t.r} · ${t.s} = ${t.r * t.s} und nicht ${t.c}.`,
        plus: `Faktorisieren heisst: ein Produkt schreiben. Die Zahlen ${t.p} und ${t.q} stimmen, aber zwischen die Klammern gehört ein Malpunkt.`,
      }[t.type];
      return `<p>${w}</p><p>Richtig ist: ${M(tri(v, t.b, t.c))} = ${M(prod(v, t.p, t.q))}</p>`;
    },
    click(el, t) {
      if (app.S!.solved) return;
      const a = el.dataset.act;
      if (a === 'probe') {
        app.S!.tries = Math.max(app.S!.tries, 1);
        $('#pr5').innerHTML = `<div class="live">${this.probe(t)}</div>`;
        el.remove();
        acts();
        return;
      }
      if (a === 'say') {
        const says = el.dataset.v === '1';
        if (t.type === 'ok') {
          if (says) return report(true, `<p><span class="ok">Genau, das stimmt!</span></p><p>${this.probe(t)}</p>`);
          E('detektiv');
          return report(false, `Prüfe nochmals: Rechne die beiden Zahlen mal und plus. Oder mach die Probe.`);
        }
        if (says) {
          E('detektiv');
          return report(false, `Leider nein. Mach die Probe: Multipliziere ${M(this.claim(t))} aus und vergleiche.`);
        }
        t.step = 2;
        $('#step').innerHTML = Object.entries(this.ERRT)
          .map(([k, s]) => `<button class="btn ghost s" data-act="err" data-e="${k}">${s}</button>`)
          .join('');
        fb(`<span class="ok">Richtig erkannt!</span> Welcher Fehler ist passiert?`, 'hint');
      } else if (a === 'err') {
        if (el.dataset.e === t.type) return report(true, `<p><span class="ok">Richtig!</span></p>${this.explain(t)}`);
        (el as HTMLButtonElement).disabled = true;
        E('detektiv');
        report(
          false,
          `Das ist es nicht. Prüfe: Was ergeben die Zahlen in ${t.name}s Klammern mal gerechnet, und was plus gerechnet?`,
        );
      }
    },
    sol(t) {
      return t.type === 'ok'
        ? `Die Faktorisierung stimmt. ${this.probe(t)}`
        : `<p>Fehler: ${this.ERRT[t.type]}</p>${this.explain(t)}`;
    },
  }),
  defineLevel({
    name: 'Faktorisieren',
    title: 'Faktorisieren',
    help: head + MK.vorgehen + MK.variable,
    gen(i) {
      const v = i < 2 ? 'x' : pick(VARS);
      if (i === 3) {
        const a = rnd(3, 9);
        return { v, p: a, q: a, b: 2 * a, c: a * a };
      }
      const P = [
        () => pr(1, 4),
        () => pr(2, 7),
        () => pr(2, 9),
        null,
        () =>
          pick([
            [4, 11],
            [3, 9],
            [2, 15],
            [5, 12],
            [4, 12],
            [3, 14],
            [2, 13],
          ]),
      ][i]!();
      return { v, p: P[0], q: P[1], b: P[0] + P[1], c: P[0] * P[1] };
    },
    view(t) {
      return `<p class="q">Faktorisiere den Term. Mach danach die Probe im Kopf.</p><div class="ans"><label for="in6" class="m" style="font-size:clamp(22px,3.4vw,30px)">${T(tri(t.v, t.b, t.c))} =</label><input id="in6" class="wide" autocomplete="off" spellcheck="false" placeholder="(${t.v} + …)(${t.v} + …)"></div><div class="row"><button class="btn quiet s" data-act="tip" id="tip6b">${ic('bulb')}Tipp: Zerlegungen zeigen</button></div><div id="tip6" style="margin-top:8px"></div>`;
    },
    click(el, t) {
      if (el.dataset.act !== 'tip') return;
      t.tip = (t.tip || 0) + 1;
      app.S!.tries = Math.max(app.S!.tries, 1);
      if (t.tip === 1) {
        $('#tip6').innerHTML =
          `<table aria-label="Zerlegungen von ${t.c}"><tr><th>mal = ${t.c}</th><th>plus</th></tr>${pairsOf(t.c)
            .map((p) => `<tr><td>${p[0]} · ${p[1]}</td><td>${p[0] + p[1]}</td></tr>`)
            .join('')}</table><p class="note">Welche Zeile hat die Summe ${t.b}?</p>`;
        el.innerHTML = `${ic('bulb')}Noch ein Tipp: Rechteck zeigen`;
      } else {
        $('#tip6').innerHTML +=
          `<div class="pic" style="max-width:300px">${rect(t.v, t.p, t.q, { lab: fullLab(t.v, t.p, t.q) })}</div>`;
        el.remove();
      }
      acts();
    },
    check(t) {
      const Rr = checkProd($in('#in6').value, t);
      report(!!Rr.ok, Rr.msg, Rr.soft);
    },
    sol(t) {
      $in('#in6').value = prod(t.v, t.p, t.q);
      return `${M(tri(t.v, t.b, t.c))} = ${M(prod(t.v, t.p, t.q))}, denn ${t.p} · ${t.q} = ${t.c} und ${t.p} + ${t.q} = ${t.b}.`;
    },
  }),
  defineLevel({
    name: 'Profi',
    title: 'Profi-Stufe',
    pro: true,
    help:
      head +
      MK.teiler +
      `<ul style="padding-left:1.2em;margin:4px 0"><li>durch 2: die Zahl ist gerade</li><li>durch 3: die Quersumme ist durch 3 teilbar</li><li>durch 4: die letzten zwei Ziffern sind durch 4 teilbar</li><li>durch 5: die Zahl endet auf 0 oder 5</li></ul>` +
      MK.trick +
      MK.system +
      MK.minus,
    gen(i) {
      const type = ['gross', 'luecke', 'offen', 'gross2', 'luecke2'][i],
        v = i < 2 ? 'x' : pick(['x', ...VARS]);
      let p, q;
      if (type === 'gross')
        [p, q] = pick([
          [8, 12],
          [9, 16],
          [6, 15],
          [7, 13],
          [11, 12],
          [12, 14],
          [8, 14],
        ]);
      else if (type === 'gross2')
        [p, q] = pick([
          [11, 13],
          [12, 15],
          [10, 14],
          [13, 14],
          [15, 16],
          [12, 18],
        ]);
      else if (type === 'offen') {
        const c = pick([24, 36, 30, 40, 48, 60]);
        return { v, type, c, all: pairsOf(c) };
      } else [p, q] = pr(3, 12);
      return { v, type, p, q, b: p + q, c: p * q };
    },
    view(t) {
      const v = t.v;
      if (t.type === 'gross' || t.type === 'gross2')
        return `<p class="q">Faktorisiere. Hier sind die Zahlen grösser.</p><div class="ans"><label for="in7" class="m" style="font-size:clamp(22px,3.4vw,30px)">${T(tri(v, t.b, t.c))} =</label><input id="in7" class="wide" autocomplete="off" spellcheck="false" placeholder="(${v} + …)(${v} + …)"></div>`;
      if (t.type === 'luecke')
        return `<p class="q">Ergänze die Lücken.</p><div class="ans" style="font-size:clamp(20px,3vw,26px)"><span class="m">(${T(v)} + ${t.p})(${T(v)} +</span><input id="q7" class="short" inputmode="numeric" autocomplete="off" aria-label="Zahl in der zweiten Klammer"><span class="m">) = ${T(`${v}² + ${t.b}${v} +`)}</span><input id="c7" class="short" inputmode="numeric" autocomplete="off" aria-label="letzte Zahl"></div>`;
      if (t.type === 'luecke2')
        return `<p class="q">Ergänze die Lücken.</p><div class="ans" style="font-size:clamp(20px,3vw,26px)"><span class="m">${T(v)}² +</span><input id="b7" class="short" inputmode="numeric" autocomplete="off" aria-label="mittlere Zahl"><span class="m">${T(v)} + ${t.c} = (${T(v)} + ${t.p})(${T(v)} +</span><input id="q7" class="short" inputmode="numeric" autocomplete="off" aria-label="Zahl in der zweiten Klammer"><span>)</span></div>`;
      return `<p class="q">Setze eine Zahl ein, sodass sich der Term faktorisieren lässt.</p><div class="ans" style="font-size:clamp(20px,3vw,26px)"><span class="m">${T(v)}² +</span><input id="b7" class="short" inputmode="numeric" autocomplete="off" aria-label="mittlere Zahl"><span class="m">${T(v)} + ${t.c} =</span><input id="in7" class="wide" autocomplete="off" spellcheck="false" placeholder="(${v} + …)(${v} + …)" aria-label="Produkt"></div><div class="ans"><label for="n7">Wie viele Zahlen passen in die Lücke?</label><input id="n7" class="short" inputmode="numeric" autocomplete="off"></div>`;
    },
    check(t) {
      const v = t.v;
      if (t.type === 'gross' || t.type === 'gross2') {
        const Rr = checkProd($in('#in7').value, t);
        return report(!!Rr.ok, Rr.msg, Rr.soft);
      }
      if (t.type === 'luecke') {
        const q = num($in('#q7').value),
          c = num($in('#c7').value);
        if (q == null || c == null) return report(false, 'Fülle beide Lücken aus.', true);
        if (q === t.q && c === t.c)
          return report(
            true,
            `<p><span class="ok">Richtig!</span> ${M(prod(v, t.p, t.q))} = ${M(tri(v, t.b, t.c))}</p>`,
          );
        E('luecke');
        if (q !== t.q)
          return report(
            false,
            `Die mittlere Zahl ist die <b>Summe</b> der Zahlen in den Klammern: ${t.p} + ? = ${t.b}.`,
          );
        return report(false, `Die letzte Zahl ist das <b>Produkt</b> der Zahlen in den Klammern: ${t.p} · ${q}.`);
      }
      if (t.type === 'luecke2') {
        const b = num($in('#b7').value),
          q = num($in('#q7').value);
        if (q == null || b == null) return report(false, 'Fülle beide Lücken aus.', true);
        if (q === t.q && b === t.b)
          return report(
            true,
            `<p><span class="ok">Richtig!</span> ${M(tri(v, t.b, t.c))} = ${M(prod(v, t.p, t.q))}</p>`,
          );
        E('luecke');
        if (q !== t.q) return report(false, `Die letzte Zahl ist das Produkt: ${t.p} · ? = ${t.c}.`);
        return report(false, `Die mittlere Zahl ist die Summe der Zahlen in den Klammern: ${t.p} + ${q}.`);
      }
      const b = num($in('#b7').value),
        n = num($in('#n7').value);
      if (b == null) return report(false, 'Setze zuerst eine Zahl in die Lücke ein.', true);
      const ok = t.all.find((p) => p[0] + p[1] === b);
      if (!ok) {
        E('summe');
        return report(
          false,
          `Mit ${b} geht es nicht: Keine Zerlegung von ${t.c} hat die Summe ${b}. Zerlege ${t.c} der Reihe nach und bilde die Summen.`,
        );
      }
      const Rr = checkProd($in('#in7').value, { v, b, c: t.c });
      if (!Rr.ok) return report(false, Rr.msg, Rr.soft);
      if (n == null)
        return report(false, `Dein Produkt stimmt! Jetzt noch: Wie viele Zahlen passen insgesamt in die Lücke?`, true);
      if (n !== t.all.length) {
        E('unvollst');
        return report(
          false,
          `Dein Produkt stimmt, aber es passen nicht ${n} Zahlen. Jede Zerlegung von ${t.c} liefert eine passende Zahl. Wie viele Zerlegungen hat ${t.c}?`,
        );
      }
      report(
        true,
        `<p><span class="ok">Stark!</span> Alle Möglichkeiten:</p><p>${t.all.map((p) => M(`${v}² + ${p[0] + p[1]}${v} + ${t.c} = ${prod(v, p[0], p[1])}`)).join('<br>')}</p>`,
      );
    },
    sol(t) {
      const v = t.v;
      if (t.type === 'gross' || t.type === 'gross2') {
        $in('#in7').value = prod(v, t.p, t.q);
        return `${M(tri(v, t.b, t.c))} = ${M(prod(v, t.p, t.q))}, denn ${t.p} · ${t.q} = ${t.c} und ${t.p} + ${t.q} = ${t.b}.`;
      }
      if (t.type === 'luecke') {
        $in('#q7').value = String(t.q);
        $in('#c7').value = String(t.c);
        return `${t.p} + ${t.q} = ${t.b} und ${t.p} · ${t.q} = ${t.c}.`;
      }
      if (t.type === 'luecke2') {
        $in('#q7').value = String(t.q);
        $in('#b7').value = String(t.b);
        return `${t.p} · ${t.q} = ${t.c} und ${t.p} + ${t.q} = ${t.b}.`;
      }
      const p = t.all[t.all.length - 1];
      $in('#b7').value = String(p[0] + p[1]);
      $in('#in7').value = String(prod(v, p[0], p[1]));
      $in('#n7').value = String(t.all.length);
      return `Es passen ${t.all.length} Zahlen:<br>${t.all.map((p) => M(`${v}² + ${p[0] + p[1]}${v} + ${t.c} = ${prod(v, p[0], p[1])}`)).join('<br>')}`;
    },
  }),
];
export const LV: Level[] = LEVELS;
export const termOf = (_lv: number, t: Partial<Task>): string =>
  t.b != null && t.c != null ? tri(t.v || 'x', t.b, t.c) : t.c != null ? `Zerlegungen von ${t.c}` : '';
