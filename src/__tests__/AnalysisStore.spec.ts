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

  it('loads the bundled sample', async () => {
    const store = useAnalysisStore()
    expect(await store.analyzeSample()).toContain('"timeline"')
    expect(store.hasData).toBe(true)
  })

  describe('only the latest attempt publishes', () => {
    const deferred = () => {
      let resolve!: (text: string) => void
      let reject!: (error: Error) => void
      const promise = new Promise<string>((res, rej) => ((resolve = res), (reject = rej)))
      return { promise, resolve, reject }
    }
    const readFile = (text: Promise<string>) => ({ text: () => text }) as File

    it('ignores a response that arrives after clear', async () => {
      const store = useAnalysisStore()
      const pending = deferred()
      const analysis = store.analyzeFromFile(readFile(pending.promise))
      store.clear()
      pending.resolve(payload)
      expect(await analysis).toBeUndefined()
      expect(store.status).toBe('idle')
    })

    it('keeps a newer validation error over an older success', async () => {
      const store = useAnalysisStore()
      const pending = deferred()
      const analysis = store.analyzeFromFile(readFile(pending.promise))
      await store.analyzeFromText(' ')
      pending.resolve(payload)
      await analysis
      expect(store.error).toBe('Content is empty')
    })

    it('keeps a newer success over an older failure', async () => {
      const store = useAnalysisStore()
      const pending = deferred()
      const analysis = store.analyzeFromFile(readFile(pending.promise))
      await store.analyzeFromText(payload)
      pending.reject(new Error('stale'))
      await analysis
      expect(store.status).toBe('ready')
      expect(store.error).toBeNull()
    })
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
