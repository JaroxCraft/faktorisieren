// Also put the single-file build into dist/ so it can be downloaded from GitHub Pages.
import fs from 'node:fs';
fs.copyFileSync('dist-single/index.html', 'dist/faktorisieren.html');
console.log('wrote dist/faktorisieren.html');
