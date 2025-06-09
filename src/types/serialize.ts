import type { Event, Person, Tag } from './core'

export interface SerializedEvent extends Event<string> {
  // 参与者ID列表
  participants?: string[]
  // 标签ID列表
  tags?: string[]
}

export type SerializedPerson = Person<string>

export type SerializedTag = Tag

export interface SerializedStore {
  events: SerializedEvent[]
  people: SerializedPerson[]
  tags: SerializedTag[]
  // 创建时间（时间戳）
  createdAt: number
}
