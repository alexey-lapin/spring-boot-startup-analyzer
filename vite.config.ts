import { URL, fileURLToPath } from 'node:url'
import { copyFile, rm, writeFile } from 'node:fs/promises'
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

  const outDir = mode === 'pages' ? 'dist-pages' : 'dist'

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
      colorModeBeforePaint(),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    // The Pages build gets its own folder so it never mixes with the Docker build.
    build: { outDir },
    // `vite-ssg build` prerenders every route to <route>/index.html, in both builds.
    ssgOptions: {
      dirStyle: 'nested',
      onFinished: async () => {
        // vite-ssg's render manifest is build input only: never publish it.
        await rm(new URL(`./${outDir}/.vite`, import.meta.url), { recursive: true, force: true })
        if (mode === 'pages') await writePagesExtras(env.VITE_APP_SITE_URL!)
      },
    },
  }
})

/** Prerendered pages paint immediately: apply the color mode before that first paint. */
const colorModeBeforePaint = (): Plugin => ({
  name: 'color-mode-before-paint',
  transformIndexHtml: () => [
    {
      tag: 'script',
      injectTo: 'head',
      // Mirrors VueUse useDark (Nuxt UI color mode): stored choice, else the system preference.
      children: `(() => {
  const mode = localStorage.getItem('vueuse-color-scheme') || 'auto'
  const dark = mode === 'dark' || (mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
})()`,
    },
  ],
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
