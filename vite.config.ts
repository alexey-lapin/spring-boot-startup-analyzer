import { URL, fileURLToPath } from 'node:url'
import { copyFile, writeFile } from 'node:fs/promises'
import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'
import ui from '@nuxt/ui/vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_APP_')
  // The shell wins: Docker builds with a placeholder that entrypoint.sh replaces at runtime.
  const base = process.env.VITE_APP_PUBLIC_PATH ?? env.VITE_APP_PUBLIC_PATH ?? '/'
  if (mode === 'pages' && !env.VITE_APP_SITE_URL?.endsWith(base)) {
    throw new Error(`The pages build needs VITE_APP_SITE_URL ending in the base ${base}`)
  }

  return {
    base,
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
      mode === 'pages' && githubPages(),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    // The Pages build gets its own folder so it never mixes with the Docker/SPA build.
    build: { outDir: mode === 'pages' ? 'dist-pages' : 'dist' },
    // Used by `vite-ssg build` (npm run build:pages) only.
    ssgOptions: {
      entry: 'src/main.pages.ts',
      dirStyle: 'nested',
      onFinished: () => writePagesExtras(env.VITE_APP_SITE_URL!),
    },
  }
})

/** GitHub Pages build: hydrate the prerendered pages and apply the color mode before first paint. */
const githubPages = (): Plugin => ({
  name: 'github-pages',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html.replace('/src/main.ts', '/src/main.pages.ts').replace(
        '</head>',
        // Mirrors VueUse useDark (Nuxt UI color mode): stored choice, else the system preference.
        `<script>(() => {
  const mode = localStorage.getItem('vueuse-color-scheme') || 'auto'
  const dark = mode === 'dark' || (mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
})()</script>
</head>`,
      ),
  },
})

/** Files only the public site needs: sitemap, llms.txt and the social card image. */
const writePagesExtras = async (site: string) => {
  const out = (file: string) => fileURLToPath(new URL(`./dist-pages/${file}`, import.meta.url))
  const pages = [
    { path: '', title: 'Analyzer', about: 'load /actuator/startup JSON and explore it' },
    { path: 'usage/', title: 'Usage', about: 'enable and expose /actuator/startup' },
  ]
  await writeFile(
    out('sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ path }) => `  <url><loc>${site}${path}</loc></url>`).join('\n')}
</urlset>
`,
  )
  await writeFile(
    out('llms.txt'),
    `# Spring Boot Startup Analyzer

> Browser-based analyzer for the Spring Boot Actuator /actuator/startup endpoint. It shows which startup steps and bean instantiations take the most time, as a summary, a tree and a table. The JSON is parsed locally and never uploaded.

## Pages

${pages.map(({ path, title, about }) => `- [${title}](${site}${path}): ${about}`).join('\n')}

## Optional

- [Source code](https://github.com/alexey-lapin/spring-boot-startup-analyzer): MIT-licensed, also published as a Docker image
`,
  )
  await copyFile(fileURLToPath(new URL('./seo/og-image.png', import.meta.url)), out('og-image.png'))
}
