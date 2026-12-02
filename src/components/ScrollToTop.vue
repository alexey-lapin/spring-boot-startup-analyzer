<template>
  <Transition
    enter-from-class="opacity-0 translate-y-2"
    leave-to-class="opacity-0 translate-y-2"
    enter-active-class="transition"
    leave-active-class="transition"
  >
    <UButton
      v-if="y > 400"
      icon="i-lucide-arrow-up"
      aria-label="Scroll to top"
      color="neutral"
      variant="subtle"
      size="lg"
      class="fixed end-6 bottom-6 z-10 rounded-full shadow-md"
      @click="y = 0"
    />
  </Transition>
</template>

<script setup lang="ts">
import { useWindowScroll } from '@vueuse/core'

const { y } = useWindowScroll({ behavior: 'smooth' })
</script>
