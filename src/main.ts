// Every build prerenders each route to static HTML (vite-ssg); the browser hydrates it here.
import './assets/main.css'
import App from './App.vue'
import { ViteSSG } from 'vite-ssg'
import { _api } from '@iconify/vue'
import { createPinia } from 'pinia'
import { routes } from './router'
import ui from '@nuxt/ui/vue-plugin'

// Every icon is bundled at build time (see vite.config.ts). Cut Iconify's network fallback so a
// missed icon renders blank instead of calling api.iconify.design: no request leaves the machine.
_api.setFetch(() => Promise.reject(new Error('Iconify network access is disabled')))

// Static servers also serve the documents by file name; give the router the route URL.
if (!import.meta.env.SSR && location.pathname.endsWith('/index.html')) {
  history.replaceState(null, '', location.href.replace(/index\.html(?=[?#]|$)/, ''))
}

export const createApp = ViteSSG(
  App,
  { routes, base: import.meta.env.BASE_URL },
  ({ app }) => {
    app.use(createPinia()).use(ui)
  },
  // Production pages are prerendered: hydrate them in place. The dev server has no HTML to adopt.
  { hydration: import.meta.env.PROD },
)
