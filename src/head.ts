import { useHead, useSeoMeta } from '@unhead/vue'
import { useRoute } from 'vue-router'

/**
 * Title and description per route everywhere. The public GitHub Pages build (`pages` mode)
 * also gets canonical URLs, social cards and structured data; self-hosted copies do not.
 */
export const usePageHead = () => {
  const route = useRoute()
  useSeoMeta({ title: () => route.meta.title, description: () => route.meta.description })

  if (import.meta.env.MODE !== 'pages') return

  const site = import.meta.env.VITE_APP_SITE_URL
  // The declared route path, so canonical and og:url always match the sitemap.
  const url = () => new URL((route.matched.at(-1)?.path ?? '/').replace(/^\//, ''), site).href
  const image = new URL('og-image.png', site).href

  useHead({ link: [{ rel: 'canonical', href: url }] })
  useSeoMeta({
    ogType: 'website',
    ogSiteName: 'Spring Boot Startup Analyzer',
    ogTitle: () => route.meta.title,
    ogDescription: () => route.meta.description,
    ogUrl: url,
    ogImage: image,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: 'Spring Boot Startup Analyzer: summary of a Spring Boot startup trace',
    twitterCard: 'summary_large_image',
  })
  useHead({
    script: () =>
      route.name === 'Home'
        ? [
            {
              type: 'application/ld+json',
              textContent: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'WebApplication',
                name: 'Spring Boot Startup Analyzer',
                url: site,
                description: route.meta.description,
                applicationCategory: 'DeveloperApplication',
                operatingSystem: 'Any',
                browserRequirements: 'Requires JavaScript',
                isAccessibleForFree: true,
                offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
                license: 'https://opensource.org/licenses/MIT',
                image,
                author: {
                  '@type': 'Person',
                  name: 'Alexey Lapin',
                  url: 'https://github.com/alexey-lapin',
                },
                sameAs: ['https://github.com/alexey-lapin/spring-boot-startup-analyzer'],
              }),
            },
          ]
        : [],
  })
}
