import { defineConfig, searchForWorkspaceRoot } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import vue from '@vitejs/plugin-vue';
import pkg from './package.json' with { type: 'json' };
import { getLocaleSchema } from './scripts/util/localeSchema.ts';
import electron from 'vite-plugin-electron/simple';

export default defineConfig({
  base: './',
  envPrefix: ['VITE_', 'APP_', 'API_'],
  define: {
    'import.meta.env.APP_VERSION': JSON.stringify(pkg.version),
    __LOCALE_SCHEMA__: getLocaleSchema(),
  },
  plugins: [
    vue(),
    electron({
      main: {
        entry: 'electron/main.ts',
      },
      preload: {
        input: 'electron/preload.ts',
      },
    }),
  ],
  server: {
    fs: {
      allow: [
        searchForWorkspaceRoot(process.cwd()),
        fileURLToPath(new URL('../../game', import.meta.url)),
        fileURLToPath(new URL('../../engine', import.meta.url)),
      ],
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
