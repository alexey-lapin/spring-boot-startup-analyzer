<template>
  <!-- On wide screens the home card fills the viewport (up to 60rem); the paste box takes the slack. -->
  <div
    class="py-6"
    :class="{ 'lg:flex lg:min-h-[min(calc(100dvh-var(--ui-header-height)),60rem)]': !hasData }"
  >
    <UCard
      v-if="!hasData"
      class="mx-auto w-full max-w-6xl lg:flex lg:flex-col"
      :ui="{ body: 'space-y-6 sm:p-6 lg:flex lg:flex-1 lg:flex-col' }"
    >
      <header>
        <h1 class="text-2xl font-semibold text-highlighted">Analyze your Spring Boot startup</h1>
        <p class="text-sm text-muted">
          Choose how to load <code>/actuator/startup</code> data. Everything runs in your browser—no
          data ever leaves your machine.
        </p>
      </header>

      <UAlert
        v-if="error"
        role="alert"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :description="error"
        :actions="[
          { label: 'Try Again', icon: 'i-lucide-rotate-ccw', onClick: analysisStore.clear },
        ]"
      >
        <template #title>
          <h2>Something went wrong</h2>
        </template>
      </UAlert>

      <div class="grid gap-4 lg:flex-1 lg:grid-cols-3 lg:grid-rows-[auto_1fr]">
        <InputMethodCard
          icon="i-lucide-globe"
          eyebrow="Endpoint"
          title="Analyze an actuator URL"
          class="lg:col-span-2"
        >
          <template #description>Supports GET or POST to capture live startup traces.</template>
          <InputUrl />
        </InputMethodCard>

        <InputMethodCard
          icon="i-lucide-file-json"
          eyebrow="File"
          title="Upload a saved response"
        >
          <template #description>
            Choose the JSON you exported from <code class="text-nowrap">/actuator/startup</code>.
          </template>
          <InputFile />
        </InputMethodCard>

        <InputMethodCard
          icon="i-lucide-clipboard"
          eyebrow="Paste"
          title="Paste raw JSON"
          class="lg:col-span-2"
        >
          <template #description
            >Handy when copying directly from the actuator response body.</template
          >
          <InputContent />
        </InputMethodCard>

        <InputMethodCard
          icon="i-lucide-code"
          eyebrow="Sample"
          title="Just browsing?"
          class="border border-dashed border-accented bg-default/60 ring-0"
        >
          <template #description>
            Load the bundled sample trace to see the experience instantly.
          </template>
          <UButton
            :loading="isLoading"
            label="Load Sample"
            icon="i-lucide-database"
            color="neutral"
            variant="outline"
            class="self-start"
            @click="loadSample"
          />
        </InputMethodCard>
      </div>
    </UCard>

    <UCard
      v-else
      :ui="{ body: 'space-y-4 sm:p-6' }"
    >
      <div class="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 class="text-2xl font-semibold break-all text-highlighted">
            {{ appName ?? 'Unknown application' }}
          </h2>
          <p class="text-sm text-muted">
            <template v-if="springBootVersion">Spring Boot {{ springBootVersion }} · </template>
            {{ events.length }} steps · {{ formatMs(totalDuration) }} total duration
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <UButton
            label="Clear"
            icon="i-lucide-trash-2"
            color="neutral"
            variant="ghost"
            @click="analysisStore.clear()"
          />
          <UFieldGroup>
            <UButton
              v-for="mode in viewModes"
              :key="mode.value"
              :label="mode.label"
              :icon="mode.icon"
              :aria-pressed="viewMode === mode.value"
              color="neutral"
              :variant="viewMode === mode.value ? 'subtle' : 'outline'"
              :ui="{ leadingIcon: viewMode === mode.value ? 'text-primary' : '' }"
              @click="viewMode = mode.value"
            />
          </UFieldGroup>
        </div>
      </div>

      <KeepAlive>
        <AnalysisSummary
          v-if="viewMode === 'summary'"
          :events="events"
          :nodes="nodes"
          :total-duration="totalDuration"
        />
        <AnalysisTree
          v-else-if="viewMode === 'tree'"
          :nodes="nodes"
        />
        <AnalysisTable
          v-else
          :events="events"
        />
      </KeepAlive>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { type AnalysisViewMode, useAnalysisStore } from '@/store/AnalysisStore'
import InputContent from '@/components/InputContent.vue'
import InputFile from '@/components/InputFile.vue'
import InputMethodCard from '@/components/InputMethodCard.vue'
import InputUrl from '@/components/InputUrl.vue'
import { defineAsyncComponent } from 'vue'
import { formatMs } from '@/utils/format'
import { storeToRefs } from 'pinia'
import { useInputContentStore } from '@/store/InputContentStore'

// Result views (and TanStack Table behind them) load only once there is something to show.
const AnalysisSummary = defineAsyncComponent(() => import('@/components/AnalysisSummary.vue'))
const AnalysisTree = defineAsyncComponent(() => import('@/components/AnalysisTree.vue'))
const AnalysisTable = defineAsyncComponent(() => import('@/components/AnalysisTable.vue'))

const analysisStore = useAnalysisStore()
const { inputContent } = storeToRefs(useInputContentStore())
const {
  appName,
  error,
  events,
  hasData,
  isLoading,
  nodes,
  springBootVersion,
  totalDuration,
  viewMode,
} = storeToRefs(analysisStore)

const viewModes: { label: string; value: AnalysisViewMode; icon: string }[] = [
  { label: 'Summary', value: 'summary', icon: 'i-lucide-layout-dashboard' },
  { label: 'Tree', value: 'tree', icon: 'i-lucide-list-tree' },
  { label: 'Table', value: 'table', icon: 'i-lucide-table' },
]

/** Shows the sample in the paste box too, unless the user typed there while it loaded. */
const loadSample = async () => {
  const before = inputContent.value
  const sample = await analysisStore.analyzeSample()
  if (sample && inputContent.value === before) inputContent.value = sample
}
</script>
