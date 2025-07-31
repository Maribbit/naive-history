import type { Event, Tag } from './core'

export type SerializedEvent = Event<string>

export type SerializedTag = Tag & {
  // 事件ID列表
  events?: string[]
}

export interface SerializedStore {
  events: SerializedEvent[]
  tags: SerializedTag[]
  // 创建时间（时间戳）
  createdAt: number
}
