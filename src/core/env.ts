export const FONTS =
  'https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&family=STIX+Two+Text:ital,wght@1,500&display=swap';
export const LS = (() => {
  try {
    const s = window.localStorage,
      k = '__fakt_test';
    s.setItem(k, '1');
    s.removeItem(k);
    return s;
  } catch (e) {
    return null;
  }
})();

export function init(): void {
  try {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = FONTS;
    document.head.append(l);
  } catch (e) {}
}
