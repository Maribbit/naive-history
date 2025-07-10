import type { FuzzyDate } from 'fuzzy-date-ts'
import type { Event, Person, Tag } from './core'

export type RuntimePerson = Person<FuzzyDate> & { type: 'person' }

export type RuntimeTag = Tag & { type: 'tag' }

export type RuntimeTagUnion = RuntimePerson  | RuntimeTag

export interface RuntimeEvent extends Event<FuzzyDate> {
  participants: RuntimePerson[]
  tags: RuntimeTag[]
}

export interface RuntimeView {
  tags: RuntimeTagUnion[];
  tagsRelation: 'disjunctive' | 'conjunctive';
}
