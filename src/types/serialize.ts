import type { Event, Person, Tag } from './core'

export type SerializedEvent = Event<string>

export type SerializedPerson = Person<string> & {
  // 事件ID列表
  events?: string[]
}

export type SerializedTag = Tag & {
  // 事件ID列表
  events?: string[]
}

export interface SerializedStore {
  events: SerializedEvent[]
  people: SerializedPerson[]
  tags: SerializedTag[]
  // 创建时间（时间戳）
  createdAt: number
}
