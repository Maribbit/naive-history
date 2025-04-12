import type { Event, Participant, Location, Tag } from './core'

export interface SerializedEvent extends Event<string> {
  // 参与者ID列表
  participants: string[]
  // 地点ID列表
  location: string[]
  // 标签ID列表
  tags: string[]
}

export type SerializedParticipant = Participant

export type SerializedLocation = Location

export type SerializedTag = Tag

export interface SerializedStore {
  events: SerializedEvent[]
  participants: SerializedParticipant[]
  locations: SerializedLocation[]
  tags: SerializedTag[]
  // 创建时间（ISO 8601）
  createdAt: string
}
