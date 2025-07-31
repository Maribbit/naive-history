import type { FuzzyDate } from 'fuzzy-date-ts'
import type { Event, Tag } from './core'

export type RuntimeTag = Tag & { type: 'tag' }

export type RuntimeTagUnion = RuntimeTag

export interface RuntimeEvent extends Event<FuzzyDate> {
  tags: RuntimeTag[]
}

export interface RuntimeView {
  tags: RuntimeTagUnion[];
  tagsRelation: 'disjunctive' | 'conjunctive';
}
