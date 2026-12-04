import { expect, type Frame, type Page } from '@playwright/test';

/** Collects runtime errors of the page; check with expectNoErrors at the end of the test. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (
      m.type() === 'error' &&
      !/fonts\.g|youtube|ERR_|favicon|Failed to load resource|Permissions policy|print\(\)/i.test(m.text())
    )
      errors.push('console: ' + m.text());
  });
  return errors;
}
export const expectNoErrors = (errors: string[]) => expect(errors, errors.join('\n')).toEqual([]);

/** Reads "x² + 7x + 12" from the task text and returns the matching numbers p, q. */
export async function solveTerm(scope: Page | Frame): Promise<[number, number]> {
  const term = (await scope.locator('#stage .term').first().textContent()) ?? '';
  const m = term.replace(/\s/g, '').match(/²\+(\d+)[a-z]\+(\d+)/);
  if (!m) throw new Error('No term found: ' + term);
  const b = +m[1],
    c = +m[2];
  for (let p = 1; p <= c; p++) if (c % p === 0 && p + c / p === b) return [p, c / p];
  throw new Error('Not solvable: ' + term);
}

/** Closes chaos popups and the cookie banner, if present. */
export async function calmDown(scope: Page | Frame) {
  await scope.evaluate(() => {
    const d = document.querySelector<HTMLDialogElement>('#c-dlg');
    if (d?.open) d.close();
    document.querySelector('.c-cookie')?.remove();
  });
}
