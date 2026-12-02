import { computed, ref } from 'vue'
import type DataNode from '@/model/DataNode'
import type Event from '@/model/Event'
import ParserFactory from '@/service/ParserFactory'
import { defineStore } from 'pinia'

export type AnalysisStatus = 'idle' | 'loading' | 'ready' | 'error'
export type AnalysisViewMode = 'summary' | 'tree' | 'table'

const parse = (payload: string) => ParserFactory.createParser(payload).parse(payload)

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
  const appName = computed(() => nodes.value.find((node) => node.key === '0')?.data.tags[0]?.value)

  const fail = (message: string): void => {
    status.value = 'error'
    error.value = message
  }

  /** Reads the payload, parses it and publishes the result, or records the failure. */
  const analyze = async (readPayload: () => Promise<string> | string): Promise<void> => {
    status.value = 'loading'
    error.value = null
    try {
      const result = parse(await readPayload())
      totalDuration.value = result.totalDuration
      events.value = result.events
      nodes.value = result.nodes
      springBootVersion.value = result.springBootVersion ?? null
      status.value = 'ready'
    } catch (err) {
      fail(err instanceof Error ? err.message : String(err))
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

  const analyzeSample = (payload: string) => analyze(() => payload)

  const clear = (): void => {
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
    fail,
    hasData,
    isLoading,
    nodes,
    springBootVersion,
    status,
    totalDuration,
    viewMode,
  }
})
