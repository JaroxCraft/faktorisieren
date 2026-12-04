import { setChaos, toggleChaos } from './chaos-toggle';
import type { Theme } from '../types';
import { go, renderSide, route } from './router';
import { app } from './state';
import { $, $in, tgt } from '../core/dom';
import { fmtNum } from '../core/format';
import { blank, fix, fromCode, save, setPersist, toCode } from '../data/store';
import { LV } from '../training/levels';
import { acts, advance, dots, fb, finishTask, newSess, startTask } from '../training/session';
import { openKeys, openPal, palOpen, toast } from '../ui/overlays';
import { applyTheme, sampleData, viewSettings } from '../views/settings';
import { copyText, gCheck, gSol, renderSheet } from '../views/worksheet';

export function setTheme(v: Theme): void {
  app.store.set.theme = v;
  save();
  applyTheme();
  if (app.curView === 'einstellungen') viewSettings();
}
export function doSample(): void {
  sampleData();
  toast('Beispieldaten geladen', { icon: 'spark', action: { label: 'Rückgängig', fn: unsample } });
  app.sess = null;
  route();
}
export function unsample(): void {
  app.store.log = app.store.log.filter((x) => !x.s);
  app.store.rev = app.store.rev.filter((x) => !x.s);
  save();
  app.sess = null;
  route();
  toast('Beispieldaten entfernt', { icon: 'trash' });
}
let gPending = 0;

export function init(): void {
  document.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === 'persistC') {
      if (!setPersist(t.checked)) t.checked = false;
      viewSettings();
    } else if (t.id === 'chaosC') void setChaos(t.checked);
  });
  document.addEventListener('click', (e) => {
    const a = tgt(e).closest<HTMLElement>('[data-act]');
    if (a && a.closest('#stage')) {
      if (!app.sess) return;
      const L = app.S ? LV[app.S!.lv] : null,
        k = a.dataset.act;
      if (k === 'check') {
        if (app.S && !app.S.solved) L?.check?.(app.S.t);
      } else if (k === 'next') {
        advance();
        startTask(true);
      } else if (k === 'sol') {
        const m = L!.sol(app.S!.t);
        finishTask('c');
        fb(m, 'hint');
        acts();
        dots(true);
      } else if (k === 'again') {
        if (app.sess!.mode === 'stufe') {
          app.store.lv[app.sess!.lv] = { i: 0, dots: [] };
          save();
        }
        newSess(app.sess!.mode, app.sess!.lv);
        startTask(true);
      } else if (L && L.click) L.click(a, app.S!.t);
      return;
    }
    const c = tgt(e).closest<HTMLElement>('[data-cmd]');
    if (!c) return;
    const k = c.dataset.cmd;
    if (k === 'palette') openPal();
    else if (k === 'chaos') void toggleChaos();
    else if (k === 'closeKeys') $<HTMLDialogElement>('#keys').close();
    else if (k === 'sample') doSample();
    else if (k === 'unsample') unsample();
    else if (k === 'theme') setTheme(c.dataset.v as Theme);
    else if (k === 'goal') {
      app.store.set.goal = Math.max(1, Math.min(50, app.store.set.goal + Number(c.dataset.d)));
      save();
      $('#goalO').textContent = String(app.store.set.goal);
      renderSide();
    } else if (k === 'showCode') {
      const c = toCode();
      $in('#codeT').value = c;
      $('#codeT').focus();
      $in('#codeT').select();
      copyText(c, 'Fortschritt-Code kopiert');
    } else if (k === 'loadCode') {
      const v = $in('#codeT').value;
      if (!v.trim()) {
        $('#codeT').focus();
        toast('Füge zuerst einen Code ein.', { icon: 'alert' });
        return;
      }
      try {
        const old = JSON.stringify(app.store),
          th = app.store.set.theme;
        app.store = fromCode(v);
        if (!app.store.set.theme) app.store.set.theme = th;
        save();
        applyTheme();
        app.sess = null;
        app.S = null;
        renderSide();
        viewSettings();
        toast(`${fmtNum(app.store.log.length)} Einträge geladen`, {
          icon: 'upload',
          action: {
            label: 'Rückgängig',
            fn: () => {
              app.store = fix(JSON.parse(old));
              save();
              app.sess = null;
              renderSide();
              if (app.curView === 'einstellungen') viewSettings();
            },
          },
        });
      } catch (err) {
        toast('Dieser Code ist ungültig oder unvollständig.', { icon: 'alert', ms: 5000 });
      }
    } else if (k === 'reset') {
      const old = JSON.stringify(app.store);
      const th = app.store.set.theme;
      app.store = blank();
      app.store.set.theme = th;
      save();
      app.sess = null;
      app.S = null;
      renderSide();
      toast('Fortschritt gelöscht', {
        icon: 'trash',
        ms: 8000,
        action: {
          label: 'Rückgängig',
          fn: () => {
            app.store = fix(JSON.parse(old));
            save();
            renderSide();
            toast('Wiederhergestellt', { icon: 'check' });
          },
        },
      });
    } else if (k === 'gdice') {
      const i = $in('#gform [name=seed]');
      i.value = String(1000 + Math.floor(Math.random() * 9000));
      i.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (k === 'gprint') {
      let ok = false;
      const f = () => {
        ok = true;
      };
      addEventListener('beforeprint', f, { once: true });
      try {
        print();
      } catch (e) {}
      setTimeout(() => {
        removeEventListener('beforeprint', f);
        if (!ok)
          toast(
            'Drucken ist hier blockiert (z.&nbsp;B. in Teams). Öffne die Datei direkt im Browser oder nutze «Als Text».',
            { icon: 'alert', ms: 7000 },
          );
      }, 600);
    } else if (k === 'ginter') {
      app.G!.inter = !app.G!.inter;
      app.G!.t0 = performance.now();
      renderSheet();
      if (app.G!.inter) $('#sheetScreen input')?.focus({ preventScroll: true });
    } else if (k === 'glink') copyText(location.href.split('#')[0] + app.ROUTE, 'Link kopiert');
    else if (k === 'closeCopy') $<HTMLDialogElement>('#copyD').close();
    else if (k === 'gtext')
      copyText(
        `${app.G!.o.title}\n\n${app.G!.items.map((it, j) => `${j + 1}) ${it.QT}`).join('\n')}\n\nLösungen\n${app.G!.items.map((it, j) => `${j + 1}) ${it.AT}`).join('\n')}`,
        'Aufgaben als Text kopiert',
      );
    else if (k === 'gcheck') gCheck(Number(c.dataset.n));
    else if (k === 'gsol') gSol(Number(c.dataset.n));
  });
  document.addEventListener('keydown', (e) => {
    const typing = tgt(e).matches('input,textarea,select');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openPal();
      return;
    }
    if (e.key === 'Enter' && typing && tgt(e).closest('#stage')) {
      e.preventDefault();
      if (!app.S) return;
      const L = LV[app.S!.lv];
      if (app.S!.solved) {
        advance();
        startTask(true);
      } else if (L.check && !(L.noCheck && L.noCheck(app.S!.t))) L.check(app.S!.t);
      return;
    }
    if (e.key === 'Enter' && typing && tgt(e).closest('li.gi')) {
      e.preventDefault();
      gCheck(Number(tgt(e).closest<HTMLElement>('li.gi')!.dataset.n));
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey || palOpen() || $<HTMLDialogElement>('#keys').open) return;
    if (e.key === '/') {
      e.preventDefault();
      openPal();
      return;
    }
    if (e.key === '?') {
      e.preventDefault();
      openKeys();
      return;
    }
    if (e.key === 'g') {
      gPending = Date.now();
      return;
    }
    if (Date.now() - gPending < 900) {
      const m = { ü: 'uebersicht', u: 'uebersicht', t: 'training', a: 'generator', w: 'wissen', e: 'einstellungen' }[
        e.key
      ];
      gPending = 0;
      if (m) {
        go('#/' + m);
        return;
      }
    }
    if (app.curView === 'training' && /^[1-7]$/.test(e.key)) go('#/training/stufe/' + e.key);
  });
}
