<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: 'start' }"
  >
    <UButton
      label="Columns"
      icon="i-lucide-columns-3"
      trailing-icon="i-lucide-chevron-down"
      color="neutral"
      variant="outline"
      size="sm"
    />
  </UDropdownMenu>
</template>

<script setup lang="ts">
import { type EventColumnId, columnLabels } from './columns'
import type { DropdownMenuItem } from '@nuxt/ui'
import type { VisibilityState } from '@tanstack/vue-table'
import { computed } from 'vue'

const { columns } = defineProps<{ columns: EventColumnId[] }>()

/** TanStack visibility state: a column is visible unless explicitly set to `false`. */
const visibility = defineModel<VisibilityState>({ required: true })

const items = computed<DropdownMenuItem[]>(() =>
  columns.map((id) => ({
    type: 'checkbox',
    label: columnLabels[id],
    checked: visibility.value[id] !== false,
    onUpdateChecked: (checked: boolean) => {
      visibility.value = { ...visibility.value, [id]: checked }
    },
    // Keep the menu open so several columns can be toggled in one go.
    onSelect: (event: Event) => event.preventDefault(),
  })),
)
</script>
