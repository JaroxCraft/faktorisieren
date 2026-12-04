import fs from 'node:fs';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { calmDown, expectNoErrors, trackErrors } from './helpers';

/**
 * Teams, Hermes-Vorschau usw. zeigen HTML in einem iframe mit sandbox="allow-scripts":
 * kein localStorage, keine Downloads, keine Modals, keine Zwischenablage.
 * Getestet wird die Einzeldatei (dist/faktorisieren.html), die man dort hochlädt.
 */
const single = path.resolve(import.meta.dirname, '../../dist/faktorisieren.html');

for (const chaos of [false, true]) {
  test(`Einzeldatei läuft in einer Sandbox${chaos ? ' (Chaos an)' : ''}`, async ({ page }) => {
    test.skip(!fs.existsSync(single), 'dist/faktorisieren.html fehlt: zuerst npm run build');
    const errors = trackErrors(page);
    await page.route('**/sandbox/outer.html', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: `<body style="margin:0"><iframe sandbox="allow-scripts" style="width:1300px;height:880px;border:0" src="./app.html${chaos ? '?chaos=1' : ''}"></iframe></body>`,
      }),
    );
    await page.route('**/sandbox/app.html*', (r) =>
      r.fulfill({ contentType: 'text/html', body: fs.readFileSync(single, 'utf8') }),
    );
    await page.goto('./sandbox/outer.html');
    const frame = page.frameLocator('iframe');
    await expect(frame.locator('h1')).toHaveText('Übersicht');
    const f = page.frames().find((x) => x !== page.mainFrame())!;
    await calmDown(f);
    await frame.locator('a.nv[href="#/einstellungen"]').click();
    await expect(frame.locator('#persistC')).toBeDisabled();
    await frame.locator('[data-cmd=sample]').click();
    await frame.locator('[data-cmd=showCode]').click();
    const code = await frame.locator('#codeT').inputValue();
    expect(code).toMatch(/^FAKT3:/);
    await f.evaluate(() => document.querySelector<HTMLDialogElement>('#copyD')?.close());
    await calmDown(f);
    await frame.locator('[data-cmd=reset]').click();
    await frame.locator('#codeT').fill(code);
    await frame.locator('[data-cmd=loadCode]').click();
    await expect(frame.locator('.toast').last()).toContainText('Einträge geladen');
    if (chaos) await expect(frame.locator('html')).toHaveClass(/chaos/);
    expectNoErrors(errors);
  });
}
