<template>
  <div>
    <p class="text-sm text-muted">{{ eyebrow }}</p>
    <h2 class="text-xl font-semibold text-highlighted">{{ title }}</h2>
    <p
      v-if="description"
      class="text-xs text-muted"
    >
      {{ description }}
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  description?: string
}>()
</script>
