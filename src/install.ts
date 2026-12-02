import type { App } from 'vue'
import { _api } from '@iconify/vue'
import { createPinia } from 'pinia'
import ui from '@nuxt/ui/vue-plugin'

// Every icon is bundled at build time (see vite.config.ts). Cut Iconify's network fallback so a
// missed icon renders blank instead of calling api.iconify.design: no request leaves the machine.
_api.setFetch(() => Promise.reject(new Error('Iconify network access is disabled')))

/** Plugins shared by the SPA entry (main.ts) and the prerendered GitHub Pages entry. */
export const installPlugins = (app: App) => app.use(createPinia()).use(ui)
