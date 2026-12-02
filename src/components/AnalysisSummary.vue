<template>
  <div class="space-y-4">
    <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      <UCard
        v-for="stat in stats"
        :key="stat.label"
        :ui="{ body: 'sm:p-4' }"
      >
        <p class="text-sm text-muted">{{ stat.label }}</p>
        <p class="text-2xl font-semibold tracking-tight text-highlighted">{{ stat.value }}</p>
        <p
          v-if="stat.hint"
          class="text-xs text-dimmed"
        >
          {{ stat.hint }}
        </p>
      </UCard>
    </section>

    <section :class="[cardRow, 'lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]']">
      <UCard :class="subgridCard">
        <template #header>
          <div class="flex flex-wrap items-end justify-between gap-x-4">
            <SectionHeading
              eyebrow="Top Startup Phases"
              title="Where time is spent"
            />
            <p class="text-xs text-muted">Cumulative time (duration field)</p>
          </div>
        </template>
        <ul class="space-y-3">
          <li
            v-for="phase in topPhases"
            :key="phase.id"
            class="space-y-1"
          >
            <div class="flex items-center justify-between gap-4 text-sm">
              <p class="truncate font-medium">{{ phase.name }}</p>
              <span class="shrink-0 text-muted">
                {{ formatMs(phase.duration) }} · {{ formatPercent(phase.share) }}
              </span>
            </div>
            <UProgress
              :model-value="Math.max(phase.share * 100, 2)"
              size="sm"
              :aria-label="`${phase.name} share of total duration`"
            />
          </li>
        </ul>
      </UCard>

      <UCard :class="subgridCard">
        <template #header>
          <SectionHeading
            eyebrow="Insights"
            title="Quick takeaways"
          />
        </template>
        <ul class="space-y-3 text-sm">
          <li
            v-for="insight in insights"
            :key="insight"
            class="flex gap-2"
          >
            <span class="text-primary">•</span>
            <span>{{ insight }}</span>
          </li>
        </ul>
      </UCard>
    </section>

    <section :class="[cardRow, 'lg:grid-cols-2']">
      <UCard
        :class="subgridCard"
        :ui="{ body: 'p-0 sm:p-0' }"
      >
        <template #header>
          <SectionHeading
            eyebrow="Bottlenecks"
            title="Top 10 slowest startup steps"
            description="Self time for each step only."
          />
        </template>
        <UTable
          :data="topSteps"
          :columns="stepColumns"
          empty="Waiting for analysis data."
          :ui="tableUi"
        />
      </UCard>

      <UCard
        :class="subgridCard"
        :ui="{ body: 'p-0 sm:p-0' }"
      >
        <template #header>
          <SectionHeading
            eyebrow="Bean Hotspots"
            :title="`Top 10 bean instantiations above ${BEAN_THRESHOLD_MS} ms`"
            description="Self time for each bean instantiation call."
          />
        </template>
        <UTable
          :data="topBeans"
          :columns="beanColumns"
          :empty="`No bean instantiations exceeded ${BEAN_THRESHOLD_MS} ms.`"
          :ui="tableUi"
        />
      </UCard>
    </section>
  </div>
</template>

<script setup lang="ts">
import { formatMs, formatPercent } from '@/utils/format'
import type DataNode from '@/model/DataNode'
import type Event from '@/model/Event'
import SectionHeading from '@/components/SectionHeading.vue'
import type { TableColumn } from '@nuxt/ui'
import { computed } from 'vue'

const props = defineProps<{
  events: Event[]
  nodes: DataNode[]
  totalDuration: number
}>()

const BEAN_THRESHOLD_MS = 10

// Cards side by side share header and body rows (subgrid), so their headers line up.
const cardRow = 'grid gap-4 lg:grid-rows-[auto_1fr] lg:gap-y-0'
const subgridCard = 'lg:row-span-2 lg:grid lg:grid-rows-subgrid'

const tableUi = {
  base: 'w-full table-fixed',
  th: 'py-2 text-xs uppercase tracking-wide',
  td: 'py-2 truncate text-default hover:whitespace-normal hover:break-all',
}

const byDurationDesc = (a: { duration: number }, b: { duration: number }) => b.duration - a.duration

const share = (value: number) => (props.totalDuration === 0 ? 0 : value / props.totalDuration)

/** Largest numeric value of `tagKey` across all events named `stepName`, or null when absent. */
const maxTagValue = (stepName: string, tagKey: string) => {
  const values = props.events
    .filter((event) => event.name === stepName)
    .flatMap((event) => event.tags.filter((tag) => tag.key === tagKey))
    .map((tag) => Number(tag.value))
    .filter((value) => !Number.isNaN(value))
  return values.length ? Math.max(...values) : null
}

const parseClassCount = computed(() =>
  maxTagValue('spring.context.config-classes.parse', 'classCount'),
)
const enhanceClassCount = computed(() =>
  maxTagValue('spring.context.config-classes.enhance', 'classCount'),
)

const beanEvents = computed(() =>
  props.events.filter((event) => event.name.startsWith('spring.beans.')),
)
const slowBeanEvents = computed(() =>
  beanEvents.value.filter((event) => event.duration >= BEAN_THRESHOLD_MS),
)

const topSteps = computed(() => [...props.events].sort(byDurationDesc).slice(0, 10))

const topPhases = computed(() =>
  props.nodes
    .map(({ data }) => ({
      id: data.id,
      name: data.name,
      duration: data.summary,
      share: share(data.summary),
    }))
    .sort(byDurationDesc)
    .slice(0, 5),
)

type BeanRow = { id: number; bean: string; step: string; duration: number }

const topBeans = computed<BeanRow[]>(() =>
  [...slowBeanEvents.value]
    .sort(byDurationDesc)
    .slice(0, 10)
    .map((event) => ({
      id: event.id,
      bean: event.tags.find((tag) => tag.key === 'beanName')?.value ?? 'Unnamed bean',
      step: event.name.replace('spring.beans.', ''),
      duration: event.duration,
    })),
)

const stats = computed(() => [
  { label: 'Total Duration', value: formatMs(props.totalDuration) },
  {
    label: 'Startup Steps',
    value: props.events.length,
    hint: `${formatMs(props.events.length ? props.totalDuration / props.events.length : 0)} avg per step`,
  },
  {
    label: 'Config Parse',
    value: parseClassCount.value ?? '—',
    hint: 'Configuration classes processed.',
  },
  {
    label: 'Config Enhance',
    value: enhanceClassCount.value ?? '—',
    hint: 'Classes proxied via CGLIB.',
  },
  {
    label: 'Bean Instantiations',
    value: beanEvents.value.length,
    hint: `${slowBeanEvents.value.length} ≥ ${BEAN_THRESHOLD_MS} ms`,
  },
])

const insights = computed(() => {
  const [topPhase] = topPhases.value
  const [slowest] = topSteps.value
  return [
    topPhase && `${topPhase.name} consumes ${formatPercent(topPhase.share)} of startup time.`,
    slowest && `${slowest.name} lasts ${formatMs(slowest.duration)} (self time).`,
    parseClassCount.value && `Configuration parsing processed ${parseClassCount.value} classes.`,
    enhanceClassCount.value && `CGLIB enhancement proxied ${enhanceClassCount.value} classes.`,
    slowBeanEvents.value.length &&
      `${slowBeanEvents.value.length} bean instantiations exceed ${BEAN_THRESHOLD_MS} ms.`,
  ].filter((insight): insight is string => Boolean(insight))
})

const idColumn = {
  accessorKey: 'id',
  header: 'Id',
  meta: { class: { th: 'w-16', td: 'font-mono text-xs text-muted' } },
} as const

const durationColumns = <T extends { duration: number }>(): TableColumn<T>[] => [
  {
    accessorKey: 'duration',
    header: 'Duration',
    cell: ({ row }) => formatMs(row.original.duration),
    meta: { class: { th: 'w-28' } },
  },
  {
    id: 'share',
    header: 'Share',
    cell: ({ row }) => formatPercent(share(row.original.duration)),
    meta: { class: { th: 'w-20 text-right', td: 'text-right' } },
  },
]

const stepColumns: TableColumn<Event>[] = [
  idColumn,
  { accessorKey: 'name', header: 'Step', meta: { class: { td: 'font-medium text-highlighted' } } },
  ...durationColumns<Event>(),
]

const beanColumns: TableColumn<BeanRow>[] = [
  idColumn,
  { accessorKey: 'bean', header: 'Bean', meta: { class: { td: 'font-medium text-highlighted' } } },
  { accessorKey: 'step', header: 'Step', meta: { class: { th: 'w-1/5' } } },
  ...durationColumns<BeanRow>(),
]
</script>
