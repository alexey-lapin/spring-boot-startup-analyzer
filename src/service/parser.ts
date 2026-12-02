import type DataNode from '@/model/DataNode'
import type Event from '@/model/Event'
import type Tag from '@/model/Tag'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'

dayjs.extend(duration)

/** `/actuator/startup` response. Jackson writes durations as ISO-8601 or as epoch seconds. */
export interface StartupResponse {
  springBootVersion?: string | null
  timeline: {
    events: {
      duration: string | number
      startupStep: { id: number; parentId?: number | null; name: string; tags: Tag[] }
    }[]
  }
}

export interface ParseResult {
  totalDuration: number
  events: Event[]
  nodes: DataNode[]
  springBootVersion: string | null
}

const isSeconds = (value: string | number) => typeof value === 'number' || !isNaN(Number(value))

const toMs = (value: string | number) =>
  isSeconds(value) ? Number(value) * 1000 : dayjs.duration(String(value)).asMilliseconds()

/**
 * Builds the step tree. A step whose parent is not in the payload (e.g. a partial buffer)
 * becomes a root and keeps its `parentId`, so it stays visible in every view.
 */
export const parse = (payload: string): ParseResult => {
  const response = JSON.parse(payload) as StartupResponse
  const items = response?.timeline?.events
  if (!Array.isArray(items)) throw new Error('This is not an /actuator/startup response')
  if (!items.length) throw new Error('The response contains no startup events')

  const byId = new Map<number, DataNode>()
  for (const { duration, startupStep: step } of items) {
    if (byId.has(step.id)) throw new Error(`Startup step ${step.id} appears more than once`)
    const ms = toMs(duration)
    const data = {
      id: step.id,
      parentId: step.parentId ?? null,
      name: step.name,
      summary: ms,
      duration: ms,
      tags: step.tags,
    }
    byId.set(step.id, { key: String(step.id), data, children: [] })
  }

  const nodes: DataNode[] = []
  for (const node of byId.values()) {
    const parent = node.data.parentId === null ? undefined : byId.get(node.data.parentId)
    if (parent) {
      parent.children.push(node)
      parent.data.duration -= node.data.summary
    } else {
      nodes.push(node)
    }
  }

  // Steps in a parent cycle are never reached from a root. Walked with a worklist and no
  // spread, so neither very deep nor very wide trees hit engine stack or argument limits.
  const pending = [...nodes]
  let reached = 0
  while (pending.length) {
    reached++
    for (const child of pending.pop()!.children) pending.push(child)
  }
  if (reached !== byId.size) throw new Error('Startup steps reference each other in a cycle')

  return {
    totalDuration: nodes.reduce((sum, node) => sum + node.data.summary, 0),
    events: [...byId.values()].map((node) => node.data),
    nodes,
    springBootVersion: response.springBootVersion ?? null,
  }
}
