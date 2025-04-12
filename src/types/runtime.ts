import type { Event, Participant, Location, Tag } from './core'

export type RuntimeParticipant = Participant

export type RuntimeLocation = Location

export type RuntimeTag = Tag

export interface RuntimeEvent extends Event<Date> {
  participants: RuntimeParticipant[]
  location: RuntimeLocation[]
  tags: RuntimeTag[]
}
