import type { AbstractEvent } from "./abstract"

export type MonolingualTag = string

export type MonolingualEvent = AbstractEvent<string, string> & {
  // 标签列表
  tags?: MonolingualTag[]
}
