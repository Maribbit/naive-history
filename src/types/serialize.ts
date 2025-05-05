import type { Event, Person, Location, Tag } from './core'

export interface SerializedEvent extends Event<string> {
  // 参与者ID列表
  participants?: string[]
  // 地点ID列表
  location?: string[]
  // 标签ID列表
  tags?: string[]
}

export type SerializedPerson = Person

export type SerializedLocation = Location

export type SerializedTag = Tag

export interface SerializedStore {
  events: SerializedEvent[]
  people: SerializedPerson[]
  locations: SerializedLocation[]
  tags: SerializedTag[]
  // 创建时间（时间戳）
  createdAt: number
}
