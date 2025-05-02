import type { FuzzyDate } from 'fuzzy-date-ts'
import type { Event, Person, Location, Tag } from './core'

export type RuntimePerson = Person

export type RuntimeLocation = Location

export type RuntimeTag = Tag

export type RuntimeTagUnion = RuntimePerson | RuntimeLocation | RuntimeTag

export interface RuntimeEvent extends Event<FuzzyDate> {
  participants: RuntimePerson[]
  location: RuntimeLocation[]
  tags: RuntimeTag[]
}
