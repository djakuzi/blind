import { defineConfig, searchForWorkspaceRoot } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import vue from '@vitejs/plugin-vue';
import pkg from './package.json' with { type: 'json' };
import { getLocaleSchema } from './scripts/util/localeSchema.ts';

// https://vite.dev/config/
export default defineConfig({
  envPrefix: ['VITE_', 'APP_', 'API_'],
  define: {
    'import.meta.env.APP_VERSION': JSON.stringify(pkg.version),
    __LOCALE_SCHEMA__: getLocaleSchema(),
  },
  plugins: [vue()],
  server: {
    fs: {
      // Dev-only: lets agent tools from <repo>/.ai-core be opened via /@fs/ on the dev server.
      allow: [
        searchForWorkspaceRoot(process.cwd()),
        fileURLToPath(new URL('../../.ai-core', import.meta.url)),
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
