<template>
  <div class="space-y-3">
    <div class="flex flex-wrap gap-2">
      <ColumnToggle
        v-model="columnVisibility"
        :columns="['parentId', 'name', 'summary', 'duration', 'tags']"
        class="mr-auto"
      />
      <UButton
        label="Expand All"
        icon="i-lucide-plus"
        color="neutral"
        variant="outline"
        size="sm"
        @click="expanded = true"
      />
      <UButton
        label="Collapse All"
        icon="i-lucide-minus"
        color="neutral"
        variant="outline"
        size="sm"
        @click="expanded = {}"
      />
    </div>

    <UTable
      v-model:expanded="expanded"
      v-model:sorting="sorting"
      v-model:column-visibility="columnVisibility"
      :data="nodes"
      :columns="columns"
      :get-row-id="(node: DataNode) => node.key"
      :get-sub-rows="(node: DataNode) => node.children"
      :ui="eventTableUi"
    />
  </div>
</template>

<script setup lang="ts">
import type { ExpandedState, SortingState, VisibilityState } from '@tanstack/vue-table'
import { eventColumns, eventTableUi } from '@/components/events/columns'
import { h, ref, watch } from 'vue'
import ColumnToggle from '@/components/events/ColumnToggle.vue'
import type DataNode from '@/model/DataNode'
import type { TableColumn } from '@nuxt/ui'
import TreeToggle from '@/components/events/TreeToggle.vue'

const props = defineProps<{ nodes: DataNode[] }>()

const expanded = ref<ExpandedState>({})
const sorting = ref<SortingState>([])
const columnVisibility = ref<VisibilityState>({ parentId: false })

const [idColumn, ...otherColumns] = eventColumns<DataNode>((node) => node.data)

const columns: TableColumn<DataNode>[] = [
  {
    ...idColumn!,
    cell: ({ row }) => h(TreeToggle, { row }),
    meta: { class: { th: 'w-[10%]' } },
  },
  ...otherColumns,
]

watch(
  () => props.nodes,
  () => (expanded.value = {}),
)
</script>
