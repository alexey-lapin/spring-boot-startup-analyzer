<template>
  <!-- Nav sits next to the title instead of centered. -->
  <UHeader :ui="{ left: 'lg:flex-none', center: 'lg:flex-1 lg:ms-6', right: 'lg:flex-none' }">
    <template #title>
      <UIcon
        name="i-lucide-zap"
        class="size-5 text-primary"
      />
      <span class="hidden sm:inline">Spring Boot Startup Analyzer</span>
    </template>

    <UNavigationMenu :items="items" />

    <template #right>
      <UColorModeButton />
      <UTooltip text="Open on GitHub">
        <UButton
          to="https://github.com/alexey-lapin/spring-boot-startup-analyzer"
          target="_blank"
          icon="i-simple-icons-github"
          aria-label="GitHub"
          color="neutral"
          variant="ghost"
        />
      </UTooltip>
    </template>

    <template #body>
      <UNavigationMenu
        :items="items"
        orientation="vertical"
        class="-mx-2.5"
      />
    </template>
  </UHeader>
</template>

<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const items: NavigationMenuItem[] = [
  { label: 'Analyzer', icon: 'i-lucide-search', to: '/' },
  { label: 'Usage', icon: 'i-lucide-book-open', to: '/usage/' },
]
</script>
