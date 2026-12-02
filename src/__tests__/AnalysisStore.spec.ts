import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import sample from '@/assets/sample.json'
import { useAnalysisStore } from '@/store/AnalysisStore'

const payload = JSON.stringify(sample)

describe('analysis store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('publishes a parsed result', async () => {
    const store = useAnalysisStore()
    await store.analyzeFromText(payload)

    expect(store.status).toBe('ready')
    expect(store.hasData).toBe(true)
    expect(store.events).toHaveLength(sample.timeline.events.length)
    expect(store.appName).toBe('com.github.alexeylapin.startupdemo.SpringStartupDemo')
    expect(store.springBootVersion).toBe(sample.springBootVersion)
  })

  it('records parse failures and recovers on clear', async () => {
    const store = useAnalysisStore()
    await store.analyzeFromText('{malformed')

    expect(store.status).toBe('error')
    expect(store.error).toMatch(/JSON/)
    expect(store.hasData).toBe(false)

    store.clear()
    expect(store.status).toBe('idle')
    expect(store.error).toBeNull()
  })

  it('rejects empty input without parsing', async () => {
    const store = useAnalysisStore()
    await store.analyzeFromText('   ')
    expect(store.error).toBe('Content is empty')
  })

  it('reports HTTP errors from the actuator endpoint', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 404, url: 'http://app/actuator/startup' })),
    )
    const store = useAnalysisStore()
    await store.analyzeFromUrl({ url: 'http://app/actuator/startup', method: 'POST' })

    expect(fetch).toHaveBeenCalledWith('http://app/actuator/startup', { method: 'POST' })
    expect(store.error).toBe('Request to http://app/actuator/startup returned 404')
    vi.unstubAllGlobals()
  })

  it('resets the view mode on clear', async () => {
    const store = useAnalysisStore()
    await store.analyzeFromText(payload)
    store.viewMode = 'table'
    store.clear()
    expect(store.viewMode).toBe('summary')
    expect(store.events).toEqual([])
  })
})
