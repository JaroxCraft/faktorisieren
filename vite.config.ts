import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Zwei Builds:
 *  - `vite build`                 → dist/ für GitHub Pages (Base /faktorisieren/)
 *  - `vite build --mode single`   → dist-single/index.html: alles in EINER Datei (für Teams, E-Mail, offline)
 */
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: single ? './' : (process.env.BASE_PATH ?? '/faktorisieren/'),
    plugins: single ? [viteSingleFile({ removeViteModuleLoader: true })] : [],
    build: {
      outDir: single ? 'dist-single' : 'dist',
      target: 'es2022',
      // Chaos-Modus: im Pages-Build separat nachgeladen, in der Einzeldatei eingebettet
      assetsInlineLimit: single ? Number.MAX_SAFE_INTEGER : 4096,
    },
  };
});
