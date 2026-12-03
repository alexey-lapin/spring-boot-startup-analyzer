<template>
  <UApp>
    <TheHeader />
    <UMain>
      <UContainer>
        <RouterView />
      </UContainer>
    </UMain>
    <ScrollToTop />
  </UApp>
</template>

<script setup lang="ts">
import ScrollToTop from '@/components/ScrollToTop.vue'
import TheHeader from '@/components/TheHeader.vue'
import { usePageHead } from '@/head'

usePageHead()
</script>
