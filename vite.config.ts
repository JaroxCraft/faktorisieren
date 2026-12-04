import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Two builds:
 *  - `vite build`                 → dist/ for GitHub Pages (base /faktorisieren/)
 *  - `vite build --mode single`   → dist-single/index.html: everything in ONE file (for Teams, e-mail, offline)
 */
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: single ? './' : (process.env.BASE_PATH ?? '/faktorisieren/'),
    plugins: single ? [viteSingleFile({ removeViteModuleLoader: true })] : [],
    build: {
      outDir: single ? 'dist-single' : 'dist',
      target: 'es2022',
      // Chaos mode: lazy-loaded chunk in the Pages build, inlined in the single-file build
      assetsInlineLimit: single ? Number.MAX_SAFE_INTEGER : 4096,
    },
  };
});
