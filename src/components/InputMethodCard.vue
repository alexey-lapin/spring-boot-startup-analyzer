<template>
  <UPageCard
    :title="title"
    :as="{ title: 'h2' }"
    variant="subtle"
    :ui="{ container: 'lg:flex sm:p-4', wrapper: 'flex-none gap-y-1', leading: 'mb-1' }"
  >
    <template #leading>
      <span
        class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary"
      >
        <UIcon
          :name="icon"
          class="size-4"
        />
        {{ eyebrow }}
      </span>
    </template>
    <template #description>
      <slot name="description" />
    </template>

    <slot />
  </UPageCard>
</template>

<script setup lang="ts">
defineProps<{
  icon: string
  eyebrow: string
  title: string
}>()
</script>
