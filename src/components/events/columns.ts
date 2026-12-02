import type { HeaderContext, Row } from '@tanstack/vue-table'
import type Event from '@/model/Event'
import SortHeader from './SortHeader.vue'
import type { TableColumn } from '@nuxt/ui'
import TagList from './TagList.vue'
import { formatNumber } from '@/utils/format'
import { h } from 'vue'

export type EventColumnId = 'id' | 'parentId' | 'name' | 'summary' | 'duration' | 'tags'

/** Human labels for the column toggle menu. */
export const columnLabels: Record<EventColumnId, string> = {
  id: 'Id',
  parentId: 'Parent Id',
  name: 'Step',
  summary: 'Duration',
  duration: 'Self',
  tags: 'Tags',
}

/** Keeps rows whose numeric value is at least the filter value. */
const atLeast = <T>(row: Row<T>, columnId: string, min: number) =>
  row.getValue<number>(columnId) >= min

/** Keeps rows having a tag whose key or value contains the filter text (case-insensitive). */
const tagsContain = <T>(row: Row<T>, columnId: string, text: string) => {
  const needle = text.toLowerCase()
  return row
    .getValue<Event['tags']>(columnId)
    .some(
      (tag) => tag.key.toLowerCase().includes(needle) || tag.value.toLowerCase().includes(needle),
    )
}

/** Shared `ui` for the event tables. */
export const eventTableUi = {
  root: 'rounded-md border border-default',
  // Fixed layout keeps the percentage widths below; under 64rem the table scrolls sideways.
  base: 'w-full min-w-5xl table-fixed',
  th: 'py-2',
  td: 'py-1.5 align-top text-default',
  // UTable adds a detail row under every expanded row; event rows have no detail content.
  tr: 'has-[>td:only-child:empty]:hidden',
}

const truncate = 'truncate hover:whitespace-normal hover:break-all'

/** Header with a sort button; UTable only sets `aria-sort` when sorting is enabled explicitly. */
const sortable = <T>(label: string) => ({
  enableSorting: true,
  header: ({ column }: HeaderContext<T, unknown>) => h(SortHeader, { column, label }),
})

/**
 * Columns shared by the tree and the flat table. `toEvent` maps a row to its event, so the same
 * definitions work for tree nodes (`node.data`) and plain events.
 */
export const eventColumns = <T>(toEvent: (row: T) => Event): TableColumn<T>[] => [
  {
    id: 'id',
    accessorFn: (row) => toEvent(row).id,
    ...sortable<T>('Id'),
    filterFn: 'equals',
    meta: { class: { th: 'w-[6%]' } },
  },
  {
    id: 'parentId',
    accessorFn: (row) => toEvent(row).parentId,
    ...sortable<T>('PId'),
    meta: { class: { th: 'w-[6%]' } },
  },
  {
    id: 'name',
    accessorFn: (row) => toEvent(row).name,
    ...sortable<T>('Step'),
    filterFn: 'includesString',
    meta: { class: { th: 'w-[30%]', td: truncate } },
  },
  {
    id: 'summary',
    accessorFn: (row) => toEvent(row).summary,
    ...sortable<T>('Dur'),
    cell: ({ getValue }) => formatNumber(getValue<number>()),
    filterFn: atLeast,
    meta: { class: { th: 'w-[8%]' } },
  },
  {
    id: 'duration',
    accessorFn: (row) => toEvent(row).duration,
    ...sortable<T>('Self'),
    cell: ({ getValue }) => formatNumber(getValue<number>()),
    filterFn: atLeast,
    meta: { class: { th: 'w-[8%]' } },
  },
  {
    id: 'tags',
    accessorFn: (row) => toEvent(row).tags,
    header: 'Tags',
    enableSorting: false,
    cell: ({ getValue }) => h(TagList, { tags: getValue<Event['tags']>() }),
    filterFn: tagsContain,
    meta: { class: { th: 'w-[40%]' } },
  },
]
