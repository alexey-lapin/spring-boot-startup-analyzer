<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <ColumnToggle
        v-model="columnVisibility"
        :columns="['id', 'parentId', 'name', 'summary', 'duration', 'tags']"
      />
      <UInput
        v-model="filters.name"
        icon="i-lucide-search"
        placeholder="Filter steps"
        aria-label="Filter by step name"
        size="sm"
        class="w-64"
      />
      <UInput
        v-model="filters.tags"
        icon="i-lucide-tag"
        placeholder="Filter tags"
        aria-label="Filter by tag"
        size="sm"
        class="w-48"
      />
      <UInputNumber
        v-model="filters.summary"
        v-bind="msInput"
        placeholder="Min Dur, ms"
        aria-label="Minimum duration in ms"
        size="sm"
        class="w-36"
      />
      <UInputNumber
        v-model="filters.duration"
        v-bind="msInput"
        placeholder="Min Self, ms"
        aria-label="Minimum self time in ms"
        size="sm"
        class="w-36"
      />
      <UButton
        label="Clear filters"
        icon="i-lucide-funnel-x"
        color="neutral"
        variant="outline"
        size="sm"
        :disabled="!columnFilters.length"
        @click="clearFilters"
      />
    </div>

    <UTable
      ref="table"
      v-model:sorting="sorting"
      v-model:column-visibility="columnVisibility"
      :column-filters="columnFilters"
      :data="events"
      :columns="columns"
      :ui="eventTableUi"
    />

    <p class="flex gap-3 text-sm text-muted">
      <span>Total: {{ events.length }}</span>
      <span>|</span>
      <span>Filtered: {{ filteredCount }}</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import type { ColumnFiltersState, SortingState, VisibilityState } from '@tanstack/vue-table'
import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
import { eventColumns, eventTableUi } from '@/components/events/columns'
import ColumnToggle from '@/components/events/ColumnToggle.vue'
import type Event from '@/model/Event'

const props = defineProps<{ events: Event[] }>()

const table = useTemplateRef('table')
const sorting = ref<SortingState>([])
const columnVisibility = ref<VisibilityState>({})

const emptyFilters = () => ({
  name: '',
  tags: '',
  summary: undefined as number | undefined,
  duration: undefined as number | undefined,
})
const filters = reactive(emptyFilters())

// Durations carry microsecond precision; keep typed thresholds such as 0.125 ms as they are.
const msInput = {
  min: 0,
  step: 0.001,
  stepSnapping: false,
  formatOptions: { maximumFractionDigits: 3 },
}

const columnFilters = computed<ColumnFiltersState>(() =>
  Object.entries(filters)
    .map(([id, value]) => ({ id, value: typeof value === 'string' ? value.trim() : value }))
    .filter(({ value }) => value !== '' && value != null),
)

const clearFilters = () => Object.assign(filters, emptyFilters())

const columns = eventColumns<Event>((event) => event)

const filteredCount = computed(
  () => table.value?.tableApi?.getFilteredRowModel().rows.length ?? props.events.length,
)

watch(
  () => props.events,
  () => {
    clearFilters()
    sorting.value = []
  },
)
</script>
