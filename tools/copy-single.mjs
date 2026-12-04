// Legt die Einzeldatei-Version zusätzlich in dist/ ab, damit sie auf GitHub Pages herunterladbar ist.
import fs from 'node:fs';
fs.copyFileSync('dist-single/index.html', 'dist/faktorisieren.html');
console.log('dist/faktorisieren.html geschrieben');
