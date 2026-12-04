import fs from 'node:fs';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { calmDown, expectNoErrors, trackErrors } from './helpers';

/**
 * Teams, the Hermes preview etc. show HTML in an iframe with sandbox="allow-scripts":
 * no localStorage, no downloads, no modals, no clipboard.
 * Tests the single-file build (dist/faktorisieren.html) that gets uploaded there.
 */
const single = path.resolve(import.meta.dirname, '../../dist/faktorisieren.html');

for (const chaos of [false, true]) {
  test(`single-file build runs in a sandbox${chaos ? ' (chaos on)' : ''}`, async ({ page }) => {
    test.skip(!fs.existsSync(single), 'dist/faktorisieren.html missing: run bun run build first');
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
    if (chaos) {
      // Wait for the intro popup and cookie banner before closing them, otherwise they open later and block clicks
      await expect(frame.locator('#c-dlg')).toHaveAttribute('open', '');
      await expect(frame.locator('.c-cookie')).toBeVisible();
    }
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
