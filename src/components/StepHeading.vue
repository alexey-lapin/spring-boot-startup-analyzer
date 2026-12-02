<template>
  <div class="flex items-center gap-3">
    <span
      class="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-inverted"
    >
      {{ step }}
    </span>
    <h2 class="text-2xl font-semibold text-highlighted">{{ title }}</h2>
  </div>
</template>

<script setup lang="ts">
defineProps<{ step: string; title: string }>()
</script>
