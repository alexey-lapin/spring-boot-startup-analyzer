import type Tag from './Tag'

export default interface Event {
  id: number
  parentId: number | null
  name: string
  /** Total time in ms, including child steps. */
  summary: number
  /** Self time in ms: `summary` minus the children's `summary`. */
  duration: number
  tags: Tag[]
}
