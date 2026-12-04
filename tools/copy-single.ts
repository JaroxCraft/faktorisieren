// Also put the single-file build into dist/ so it can be downloaded from GitHub Pages.
await Bun.write('dist/faktorisieren.html', Bun.file('dist-single/index.html'));
console.log('wrote dist/faktorisieren.html');
