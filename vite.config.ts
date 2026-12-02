import { URL, fileURLToPath } from 'node:url'

import { defineConfig } from 'vite'
import ui from '@nuxt/ui/vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.VITE_APP_PUBLIC_PATH ?? '/',
  plugins: [
    vue(),
    vueDevTools(),
    ui({
      ui: {
        colors: { primary: 'lime', neutral: 'zinc' },
      },
      // Bundle every icon used in src at build time so the app never calls the Iconify API:
      // the analyzer promises that no data leaves the machine, and it should work offline.
      icon: { clientBundle: { scan: true } },
      // Auto-import only Nuxt UI's U* components; app components are imported explicitly.
      components: { dirs: [] },
      // Generate theme CSS only for the components the app actually renders.
      experimental: { componentDetection: true },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
