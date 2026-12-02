import { type RouteRecordRaw, createRouter, createWebHistory } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title: string
    description: string
  }
}

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/AnalyzerView.vue'),
    meta: {
      title: 'Spring Boot Startup Analyzer: visualize /actuator/startup',
      description:
        'Find what slows down Spring Boot startup. Load /actuator/startup JSON and explore ' +
        'startup steps as a summary, tree or table, in your browser with no upload.',
    },
  },
  {
    path: '/usage/',
    name: 'Usage',
    component: () => import('@/views/UsageView.vue'),
    meta: {
      title: 'Enable /actuator/startup in Spring Boot | Startup Analyzer',
      description:
        'Turn on Spring Boot startup tracking with BufferingApplicationStartup, expose ' +
        '/actuator/startup, and configure CORS and Spring Security to analyze it remotely.',
    },
  },
]

export const createAppRouter = () =>
  createRouter({ history: createWebHistory(import.meta.env.BASE_URL), routes })
