import type { FuzzyDate } from 'fuzzy-date-ts'
import type { Event, Person, Tag } from './core'

export type RuntimePerson = Person

export type RuntimeTag = Tag

export type RuntimeTagUnion = RuntimePerson  | RuntimeTag

export interface RuntimeEvent extends Event<FuzzyDate> {
  participants: RuntimePerson[]
  tags: RuntimeTag[]
}
