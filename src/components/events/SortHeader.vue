<template>
  <UButton
    :label="label"
    :icon="icon"
    :aria-label="`Sort by ${label}`"
    color="neutral"
    variant="ghost"
    size="xs"
    trailing
    class="-mx-2 text-sm font-semibold text-highlighted"
    @click="cycleSorting"
  />
</template>

<script setup lang="ts">
import type { Column } from '@tanstack/vue-table'
import { computed } from 'vue'

const { column, label } = defineProps<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- any row type
  column: Column<any>
  label: string
}>()

/** Ascending, then descending, then back to the original order. */
const cycleSorting = () => {
  const sorted = column.getIsSorted()
  if (sorted === 'desc') column.clearSorting()
  else column.toggleSorting(sorted === 'asc')
}

const icon = computed(
  () =>
    ({ asc: 'i-lucide-arrow-up-narrow-wide', desc: 'i-lucide-arrow-down-wide-narrow' })[
      String(column.getIsSorted())
    ] ?? 'i-lucide-arrow-up-down',
)
</script>
