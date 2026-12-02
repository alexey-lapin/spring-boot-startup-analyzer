import { computed, ref } from 'vue'
import type DataNode from '@/model/DataNode'
import type Event from '@/model/Event'
import { defineStore } from 'pinia'
import { parse } from '@/service/parser'

export type AnalysisStatus = 'idle' | 'loading' | 'ready' | 'error'
export type AnalysisViewMode = 'summary' | 'tree' | 'table'

export const useAnalysisStore = defineStore('sbsa-analysis', () => {
  const status = ref<AnalysisStatus>('idle')
  const totalDuration = ref(0)
  const events = ref<Event[]>([])
  const nodes = ref<DataNode[]>([])
  const springBootVersion = ref<string | null>(null)
  const viewMode = ref<AnalysisViewMode>('summary')
  const error = ref<string | null>(null)

  const hasData = computed(() => status.value === 'ready' && nodes.value.length > 0)
  const isLoading = computed(() => status.value === 'loading')
  const appName = computed(
    () =>
      events.value.flatMap((event) => event.tags).find((tag) => tag.key === 'mainApplicationClass')
        ?.value,
  )

  // Every attempt and every clear starts a new generation; only the latest one may publish.
  let generation = 0

  const fail = (message: string): void => {
    generation++
    status.value = 'error'
    error.value = message
  }

  /**
   * Reads the payload, parses it and publishes the result, or records the failure.
   * Resolves to the payload when it was published.
   */
  const analyze = async (
    readPayload: () => Promise<string> | string,
  ): Promise<string | undefined> => {
    const current = ++generation
    status.value = 'loading'
    error.value = null
    try {
      const payload = await readPayload()
      if (current !== generation) return
      const result = parse(payload)
      totalDuration.value = result.totalDuration
      events.value = result.events
      nodes.value = result.nodes
      springBootVersion.value = result.springBootVersion
      status.value = 'ready'
      return payload
    } catch (err) {
      if (current === generation) fail(err instanceof Error ? err.message : String(err))
    }
  }

  const analyzeFromUrl = ({ url, method }: { url: string; method: string }) => {
    if (!url) return fail('URL is required')
    return analyze(async () => {
      const response = await fetch(url, { method })
      if (!response.ok) {
        throw new Error(`Request to ${response.url} returned ${response.status}`)
      }
      return response.text()
    })
  }

  const analyzeFromFile = (file: File) => analyze(() => file.text())

  const analyzeFromText = (payload: string) => {
    if (!payload.trim()) return fail('Content is empty')
    return analyze(() => payload)
  }

  const analyzeSample = () =>
    analyze(async () => JSON.stringify((await import('@/assets/sample.json')).default, null, 2))

  const clear = (): void => {
    generation++
    status.value = 'idle'
    error.value = null
    viewMode.value = 'summary'
    totalDuration.value = 0
    events.value = []
    nodes.value = []
    springBootVersion.value = null
  }

  return {
    analyzeFromFile,
    analyzeFromText,
    analyzeFromUrl,
    analyzeSample,
    appName,
    clear,
    error,
    events,
    hasData,
    isLoading,
    nodes,
    springBootVersion,
    status,
    totalDuration,
    viewMode,
  }
})
