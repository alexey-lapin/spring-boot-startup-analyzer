import './assets/main.css'
import App from './App.vue'
import { createApp } from 'vue'
import { createAppRouter } from './router'
import { installPlugins } from './install'

installPlugins(createApp(App)).use(createAppRouter()).mount('#app')
