import { expect, test, type Page } from '@playwright/test';

import { calmDown, expectNoErrors, solveTerm, trackErrors } from './helpers';

/** Zählt AudioContext- und Sprachausgabe-Aufrufe (zum Prüfen, ob stop() wirklich alles verstummen lässt). */
async function countAudio(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __au: { made: number; closed: number; cancel: number } };
    w.__au = { made: 0, closed: 0, cancel: 0 };
    const Orig = window.AudioContext;
    if (Orig)
      window.AudioContext = class extends Orig {
        constructor(o?: AudioContextOptions) {
          super(o);
          w.__au.made++;
        }
        override close() {
          w.__au.closed++;
          return super.close();
        }
      };
    const s = window.speechSynthesis;
    if (s) {
      const c = s.cancel.bind(s);
      s.cancel = () => {
        w.__au.cancel++;
        c();
      };
    }
  });
}
const audioStats = (page: Page) =>
  page.evaluate(() => (window as unknown as { __au: { made: number; closed: number; cancel: number } }).__au);

/** Alle Spuren der Chaos-Ebene im DOM. */
const chaosNodes = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('[class^="c-"],[class*=" c-"],[id^="c-"],.chaos-gif,link[href*="Bungee"]')].map(
      (e) => e.tagName + '.' + e.className + '#' + e.id,
    ),
  );

/** Wartet auf das Patchnotes-Popup und schliesst es (plus Keks-Banner). */
async function dismissIntro(page: Page) {
  await expect(page.locator('#c-dlg')).toHaveAttribute('open', '');
  await calmDown(page);
  await expect(page.locator('.c-cookie')).toBeVisible();
  await calmDown(page);
}

test.beforeEach(async ({ page }) => {
  // Keine echten YouTube-Videos im Test: der Wächter muss auf die eigene Version umschalten
  await page.route(/youtube/, (r) => r.abort());
});

test('?chaos=1: Laufband, Rechti, TV und Patchnotes erscheinen', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./?chaos=1');
  await expect(page.locator('html')).toHaveClass(/(^|\s)chaos(\s|$)/);
  await expect(page.locator('.c-ticker')).toBeVisible();
  await expect(page.locator('#c-rechti')).toBeVisible();
  await expect(page.locator('#c-tv')).toBeVisible();
  await expect(page.locator('.c-ctl button')).toHaveCount(3);
  await expect(page.locator('#c-dlg h2')).toContainText('PATCHNOTES v5.0.0');
  await expect(page.locator('#c-dlg .c-pn section')).not.toHaveCount(0);
  await expect(page.locator('#c-dlg .c-pn')).toContainText('Bekannt');
  // Esc schliesst das Popup
  await page.keyboard.press('Escape');
  await expect(page.locator('#c-dlg')).not.toHaveAttribute('open', '');
  await expect(page.locator('.topbar .chaos-gif')).toBeVisible();
  expectNoErrors(errors);
});

test('Chaos auf dem Handy: TV als Pille @mobile', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 900, 'nur schmale Bildschirme');
  const errors = trackErrors(page);
  await page.goto('./?chaos=1');
  await expect(page.locator('html')).toHaveClass(/chaos/);
  await expect(page.locator('#c-tvpill')).toBeVisible();
  await expect(page.locator('#c-tv')).toBeHidden();
  await dismissIntro(page);
  await page.locator('#c-tvpill').click();
  await expect(page.locator('#c-tv')).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/tvopen/);
  expectNoErrors(errors);
});

test('Training mit Chaos: Aura sinkt bei falsch, steigt bei richtig', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./?chaos=1#/training/stufe/3');
  await dismissIntro(page);
  const aura = page.locator('#c-aura');
  await expect(aura).toHaveText('+0');
  await page.fill('#p3', '1');
  await page.fill('#q3', '1');
  await page.click('[data-act=check]');
  await expect(page.locator('#fb')).toHaveClass(/f-no/);
  await expect(aura).toHaveText('-50');
  const [p, q] = await solveTerm(page);
  await page.fill('#p3', String(p));
  await page.fill('#q3', String(q));
  await page.keyboard.press('Enter');
  await expect(page.locator('#fb')).toHaveClass(/f-ok/);
  await expect(aura).toHaveText('+50');
  expectNoErrors(errors);
});

test('Chaos ein, aus, ein: räumt vollständig auf und startet sauber neu', async ({ page }) => {
  const errors = trackErrors(page);
  await countAudio(page);
  await page.goto('./?chaos=1#/einstellungen');
  await dismissIntro(page);
  await expect(page.locator('.c-ticker')).toHaveCount(1);
  expect(await audioStats(page)).toMatchObject({ closed: 0 });

  await page.locator('#chaosC').uncheck();
  await expect(page.locator('html')).not.toHaveClass(/chaos|l3|l5|l7|l9|l11|tvopen/);
  expect(await chaosNodes(page)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.getAttribute('style') ?? '')).not.toContain('--g-');
  expect(await page.title()).not.toMatch(/\p{Extended_Pictographic}/u);
  const st = await audioStats(page);
  expect(st.closed).toBe(st.made);
  expect(st.cancel).toBeGreaterThan(0);
  // Intervalle und Timer laufen nicht weiter
  await page.waitForTimeout(3000);
  expect(await chaosNodes(page)).toEqual([]);
  expect(await page.evaluate(() => document.querySelectorAll('link[rel~="icon"]').length)).toBe(1);

  // Wieder einschalten (diesmal über die Seitenleiste)
  await page.locator('#chaosSide').click();
  await expect(page.locator('html')).toHaveClass(/(^|\s)chaos(\s|$)/);
  await expect(page.locator('#c-rechti')).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page.locator('#c-rechti')).toHaveCount(1);
  await expect(page.locator('.c-ticker')).toHaveCount(1);
  await expect(page.locator('#c-tv')).toHaveCount(1);
  await expect(page.locator('#c-dlg')).toHaveCount(1);
  await expect(page.locator('#c-canvas')).toHaveCount(1);
  await expect(page.locator('.c-ctl button')).toHaveCount(3);
  await expect(page.locator('.c-visits')).toHaveCount(1);
  expectNoErrors(errors);
});

test('Rechti lässt sich mit der Maus ziehen', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./?chaos=1');
  await dismissIntro(page);
  const rechti = page.locator('#c-rechti');
  const a = (await rechti.boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2 - 120, a.y + a.height / 2 - 90, { steps: 8 });
  await page.mouse.move(a.x + a.width / 2 - 250, a.y + a.height / 2 - 200, { steps: 8 });
  await page.mouse.up();
  const b = (await rechti.boundingBox())!;
  expect(a.x - b.x).toBeGreaterThan(200);
  expect(a.y - b.y).toBeGreaterThan(150);
  // Ziehen verschiebt nur, die Grösse bleibt
  await expect(rechti).toHaveCSS('--rs', '96px');
  expectNoErrors(errors);
});
