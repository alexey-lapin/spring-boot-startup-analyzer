import './assets/main.css'
import App from './App.vue'
import { _api } from '@iconify/vue'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import ui from '@nuxt/ui/vue-plugin'

// Every icon is bundled at build time (see vite.config.ts). Cut Iconify's network fallback so a
// missed icon renders blank instead of calling api.iconify.design: no request leaves the machine.
_api.setFetch(() => Promise.reject(new Error('Iconify network access is disabled')))

createApp(App).use(createPinia()).use(router).use(ui).mount('#app')
