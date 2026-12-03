// GitHub Pages entry: every route is prerendered to static HTML (vite-ssg) and hydrated here.
import './assets/main.css'
import App from './App.vue'
import { ViteSSG } from 'vite-ssg'
import { installPlugins } from './install'
import { routes } from './router'

if (!import.meta.env.SSR) {
  const base = import.meta.env.BASE_URL

  // GitHub Pages also serves the documents by file name; give the router the route URL.
  if (location.pathname.endsWith('/index.html')) {
    history.replaceState(null, '', location.href.replace(/index\.html(?=[?#]|$)/, ''))
  }

  // The site used hash routing before: send old bookmarks (#/ and #/usage) to the real pages,
  // keeping query parameters from both the URL and the fragment.
  const legacyPages: Record<string, string> = { '/': '', '/usage': 'usage/', '/usage/': 'usage/' }
  const [path = '', ...rest] = location.hash.slice(1).split('?')
  const legacyPage = Object.hasOwn(legacyPages, path) ? legacyPages[path] : undefined
  if (legacyPage !== undefined) {
    const query = new URLSearchParams(location.search)
    new URLSearchParams(rest.join('?')).forEach((value, key) => query.append(key, value))
    const target = `${base}${legacyPage}${query.size ? `?${query}` : ''}`
    if (legacyPage) location.replace(target)
    else history.replaceState(null, '', target)
  }
}

export const createApp = ViteSSG(App, { routes, base: import.meta.env.BASE_URL }, ({ app }) => {
  installPlugins(app)
})
