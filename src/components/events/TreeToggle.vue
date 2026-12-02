<template>
  <div
    class="flex items-center gap-1"
    :style="{ paddingInlineStart: `${row.depth * 0.4}rem` }"
  >
    <UButton
      v-if="row.getCanExpand()"
      :icon="row.getIsExpanded() ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
      :aria-label="`${row.getIsExpanded() ? 'Collapse' : 'Expand'} step ${row.original.data.id} ${row.original.data.name}`"
      :aria-expanded="row.getIsExpanded()"
      color="neutral"
      variant="ghost"
      size="xs"
      square
      @click="row.toggleExpanded()"
    />
    <span
      v-else
      class="w-6"
    />
    <span>{{ row.original.data.id }}</span>
    <span class="sr-only">, level {{ row.depth + 1 }}</span>
  </div>
</template>

<script setup lang="ts">
import type DataNode from '@/model/DataNode'
import type { Row } from '@tanstack/vue-table'

defineProps<{ row: Row<DataNode> }>()
</script>
