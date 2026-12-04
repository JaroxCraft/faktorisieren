import { expect, test } from '@playwright/test';

import { expectNoErrors, solveTerm, trackErrors } from './helpers';

test('alle Ansichten laden ohne Fehler @mobile', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./');
  await expect(page.locator('h1')).toHaveText('Übersicht');
  for (const [href, title] of [
    ['#/training', 'Training'],
    ['#/generator', 'Arbeitsblatt'],
    ['#/wissen', 'Wissen'],
    ['#/einstellungen', 'Einstellungen'],
    ['#/uebersicht', 'Übersicht'],
  ]) {
    await page.locator(`a.nv[href="${href}"]`).click();
    await expect(page.locator('h1')).toHaveText(title);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  );
  expectNoErrors(errors);
});

test('Training: falsche, dann richtige Antwort', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./#/training/stufe/3');
  await page.fill('#p3', '1');
  await page.fill('#q3', '1');
  await page.click('[data-act=check]');
  await expect(page.locator('#fb')).toHaveClass(/f-no/);
  const [p, q] = await solveTerm(page);
  await page.fill('#p3', String(p));
  await page.fill('#q3', String(q));
  await page.keyboard.press('Enter');
  await expect(page.locator('#fb')).toHaveClass(/f-ok/);
  await expect(page.locator('#dots .dot.b')).toHaveCount(1);
  expectNoErrors(errors);
});

test('jede Stufe lässt sich bis zur Lösung durchspielen', async ({ page }) => {
  const errors = trackErrors(page);
  for (let l = 1; l <= 7; l++) {
    await page.goto(`./#/training/stufe/${l}`);
    await page.reload();
    for (let k = 0; k < 2; k++) {
      // Falsch antworten, bis «Lösung zeigen» erscheint; Entscheidungsknöpfe der Reihe nach probieren
      for (let round = 0; round < 8 && !(await page.locator('#stage [data-act=next]').count()); round++) {
        const sol = page.locator('#stage [data-act=sol]');
        if (await sol.count()) {
          await sol.click();
          break;
        }
        const choice = page.locator(
          '#stage [data-act=say]:not([disabled]), #stage [data-act=sq], #stage [data-act=err]:not([disabled])',
        );
        if (await choice.count()) await choice.nth(round % (await choice.count())).click();
        for (const input of await page.locator('#stage input:not([readonly])').all()) {
          const ph = (await input.getAttribute('placeholder')) ?? '';
          await input.fill(ph.includes('…') ? ph.replace(/…/g, '1') : '1');
        }
        const check = page.locator('#stage [data-act=check]');
        if (await check.count()) await check.click();
      }
      await expect(page.locator('#stage [data-act=next]')).toBeVisible();
      await page.locator('#stage [data-act=next]').click();
    }
  }
  expectNoErrors(errors);
});

test('Arbeitsblatt: Blatt-Nummer ist reproduzierbar, Online-Lösen mit Minus', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./#/generator?typ=mix&n=12&seed=4242');
  const first = await page.locator('#sheetScreen .items > li').allTextContents();
  await page.goto('./#/uebersicht');
  await page.goto('./#/generator?typ=mix&n=12&seed=4242');
  await page.reload();
  expect(await page.locator('#sheetScreen .items > li').allTextContents()).toEqual(first);

  await page.selectOption('#gform [name=typ]', 'fakt');
  await page.locator('.adv summary').click();
  await page.check('#gform [name=neg]');
  await expect(page).toHaveURL(/typ=fakt.*neg=1/);
  await page.click('[data-cmd=ginter]');
  const sol0 = (await page.locator('#sheetPrint .sols li').first().textContent())!;
  await page.fill('#g0', sol0);
  await page.keyboard.press('Enter');
  await expect(page.locator('li.gi[data-n="0"] .gi-fb')).toContainText('Richtig');
  await expect(page.locator('#gscore')).toContainText('1 / 12');
  expectNoErrors(errors);
});

test('Befehlssuche, Beispieldaten und Rückgängig', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./');
  await page.click('[data-cmd=sample]');
  await expect(page.locator('.lvrow .cell.r-a').first()).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.keyboard.type('stufe 4');
  await page.keyboard.press('Enter');
  await expect(page.locator('#lvTitle')).toContainText('Quadrat');

  await page.goto('./#/einstellungen');
  const before = await page.evaluate(() => document.querySelectorAll('.toast').length);
  await page.click('[data-cmd=reset]');
  await page.locator('.toast button').last().click();
  expect(before).toBeGreaterThanOrEqual(0);
  await page.locator('a.nv[href="#/uebersicht"]').click();
  await expect(page.locator('.lvrow .cell.r-a').first()).toBeVisible();
  expectNoErrors(errors);
});

test('Speichern ist opt-in', async ({ page }) => {
  await page.goto('./');
  await page.click('[data-cmd=sample]');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  await page.locator('a.nv[href="#/einstellungen"]').click();
  await page.check('#persistC');
  expect(await page.evaluate(() => Object.keys(localStorage))).toContain('faktorisieren.v3');
  await page.reload();
  await page.locator('a.nv[href="#/uebersicht"]').click();
  await expect(page.locator('.lvrow .cell.r-a').first()).toBeVisible();
  await page.locator('a.nv[href="#/einstellungen"]').click();
  await page.uncheck('#persistC');
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('faktorisieren')))).toEqual([]);
});
