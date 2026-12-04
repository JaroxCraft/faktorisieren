import { initChaos } from './app/chaos-toggle';
import { go, renderSide, route } from './app/router';
import { app } from './app/state';
import { REPO_URL } from './core/constants';
import { $, tgt } from './core/dom';
import { isMac } from './core/format';
import { KEY, load } from './data/store';
import { ic } from './ui/icons';
import { applyTheme } from './views/settings';
import { init as initEnv } from './core/env';
import { init as initStore } from './data/store';
import { init as initRouter } from './app/router';
import { init as initTraining } from './views/training';
import { init as initSettings } from './views/settings';
import { init as initOverlays } from './ui/overlays';
import { init as initActions } from './app/actions';
import './styles/app.css';

function start(): void {
  $('#palIc').innerHTML = ic('search');
  $('#ghIc').innerHTML = ic('github');
  $<HTMLAnchorElement>('#ghSide').href = REPO_URL;
  $('#sideHint').innerHTML = `<kbd>${isMac ? '⌘' : 'Ctrl'} K</kbd> Suchen · <kbd>?</kbd> Kürzel`;
  applyTheme();
  window.addEventListener('hashchange', () => {
    if (app.navLock || location.hash === app.ROUTE) return;
    app.ROUTE = location.hash || '#/uebersicht';
    route();
  });
  document.addEventListener(
    'click',
    (e) => {
      const a = tgt(e).closest('a[href^="#/"]');
      if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      go(a.getAttribute('href')!);
    },
    true,
  );
  window.addEventListener('storage', (e) => {
    if (app.persist && e.key === KEY) {
      app.store = load();
      renderSide();
    }
  });
  route();
}

// Same order as in the original single-file version
initEnv();
initStore();
initRouter();
initTraining();
initSettings();
initOverlays();
initActions();
start();
initChaos();
