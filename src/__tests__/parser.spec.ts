import { type StartupResponse, parse } from '@/service/parser'
import { describe, expect, it } from 'vitest'
import sample from '@/assets/sample.json'
import sampleEpoch from '@/assets/sample-epoch.json'

type Step = [id: number, parentId: number | null, duration: string | number]

const payload = (steps: Step[]) =>
  JSON.stringify({
    springBootVersion: '3.1.4',
    timeline: {
      events: steps.map(([id, parentId, duration]) => ({
        duration,
        startupStep: { id, parentId, name: `step-${id}`, tags: [] },
      })),
    },
  } satisfies StartupResponse)

const tree = (nodes: ReturnType<typeof parse>['nodes']): unknown =>
  nodes.map((node) => [node.data.id, tree(node.children)])

describe('parse', () => {
  it('builds the tree with cumulative and self time', () => {
    const result = parse(
      payload([
        [1, null, 'PT5S'],
        [2, 1, 'PT3S'],
        [3, 2, 'PT1S'],
        [4, null, 'PT1S'],
      ]),
    )

    expect(tree(result.nodes)).toEqual([
      [1, [[2, [[3, []]]]]],
      [4, []],
    ])
    expect(result.totalDuration).toBe(6000)
    expect(result.events.map((event) => [event.id, event.summary, event.duration])).toEqual([
      [1, 5000, 2000],
      [2, 3000, 2000],
      [3, 1000, 1000],
      [4, 1000, 1000],
    ])
    expect(result.springBootVersion).toBe('3.1.4')
  })

  it('reads epoch seconds as numbers or numeric strings', () => {
    const result = parse(
      payload([
        [1, null, 0.191387578],
        [2, 1, '0.000010641'],
      ]),
    )
    expect(result.events[0]!.summary).toBeCloseTo(191.387578, 6)
    expect(result.events[1]!.summary).toBeCloseTo(0.010641, 6)
  })

  it('links a child listed before its parent', () => {
    const result = parse(
      payload([
        [2, 1, 'PT1S'],
        [1, null, 'PT2S'],
      ]),
    )
    expect(tree(result.nodes)).toEqual([[1, [[2, []]]]])
  })

  it('keeps steps whose parent is missing as roots, with their parent id', () => {
    const result = parse(
      payload([
        [1, null, 'PT1S'],
        [5, 4, 'PT2S'],
        [6, 5, 'PT1S'],
      ]),
    )
    expect(tree(result.nodes)).toEqual([
      [1, []],
      [5, [[6, []]]],
    ])
    expect(result.nodes[1]!.data.parentId).toBe(4)
    expect(result.totalDuration).toBe(3000)
  })

  it.each([
    ['deep', (i: number) => i - 1],
    ['wide', () => 0],
  ])('handles %s trees', (_, parentOf) => {
    const steps = Array.from({ length: 150_000 }, (_, i): Step => [i, i ? parentOf(i) : null, 0])
    expect(parse(payload(steps)).events).toHaveLength(150_000)
  })

  it('shows a trace in which every parent is missing', () => {
    const result = parse(
      payload([
        [1702, 4, 0.1],
        [1703, 4, 0.2],
      ]),
    )
    expect(result.nodes).toHaveLength(2)
  })

  it.each([
    ['empty event lists', payload([]), /no startup events/],
    ['other JSON', '{"status":"UP"}', /not an \/actuator\/startup/],
    [
      'duplicate ids',
      payload([
        [1, null, 'PT1S'],
        [1, null, 'PT1S'],
      ]),
      /more than once/,
    ],
    [
      'cycles',
      payload([
        [1, 2, 'PT1S'],
        [2, 1, 'PT1S'],
      ]),
      /cycle/,
    ],
    ['self-parents', payload([[1, 1, 'PT1S']]), /cycle/],
  ])('rejects %s', (_, input, message) => {
    expect(() => parse(input)).toThrow(message)
  })

  it.each([
    ['ISO', sample],
    ['epoch', sampleEpoch],
  ])('parses the bundled %s sample', (_, response) => {
    const result = parse(JSON.stringify(response))
    expect(result.events).toHaveLength(response.timeline.events.length)
    expect(result.nodes.length).toBeGreaterThan(0)
  })
})
