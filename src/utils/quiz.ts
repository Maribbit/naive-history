import { v4 as uuidv4 } from 'uuid'
import { FuzzyDate } from 'fuzzy-date-ts'
import type { RuntimeEvent } from '@/types/runtime'
import type { QuizConfig, QuizEventSnapshot, QuizRound } from '@/types/quiz'
import type { FuzzyDateOptions } from 'fuzzy-date-ts'
import { compareFuzzyDate } from '@/utils/date-util'

export const DEFAULT_QUIZ_CONFIG: QuizConfig = {
  eventsPerRound: 3,
  totalRounds: 5,
  timeLimitSeconds: 60,
}

export const QUIZ_LIMITS = {
  minEventsPerRound: 2,
  maxEventsPerRound: 10,
  minRounds: 1,
  maxRounds: 10,
  minTimeLimit: 10,
  maxTimeLimit: 120,
}

export interface CreateRoundsOptions {
  config: QuizConfig
  snapshots: QuizEventSnapshot[]
}

export const serializeEventSnapshots = (
  events: RuntimeEvent[],
): Record<string, QuizEventSnapshot> => {
  const snapshots: Record<string, QuizEventSnapshot> = {}

  for (const event of events) {
    snapshots[event.id] = {
      id: event.id,
      title: event.title,
      description: event.description,
      date: toFuzzyDateOptions(event.date),
    }
  }

  return snapshots
}

const toFuzzyDateOptions = (date: FuzzyDate): FuzzyDateOptions => {
  return {
    year: date.year,
    month: date.month,
    day: date.day,
    hour: date.hour,
    minute: date.minute,
    second: date.second,
    millisecond: date.millisecond,
  }
}

const shuffle = <T>(items: T[]): T[] => {
  const array = [...items]
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
  return array
}

const pickRandomSubset = <T>(pool: T[], count: number): T[] => {
  if (pool.length <= count) {
    return shuffle(pool)
  }
  const copy = [...pool]
  const result: T[] = []
  for (let i = 0; i < count; i += 1) {
    const index = Math.floor(Math.random() * copy.length)
    const [item] = copy.splice(index, 1)
    result.push(item)
  }
  return result
}

export const createRounds = ({ config, snapshots }: CreateRoundsOptions): QuizRound[] => {
  const availableSnapshots = [...snapshots]
  const rounds: QuizRound[] = []
  const eventsPerRound = Math.max(1, Math.min(config.eventsPerRound, availableSnapshots.length))

  for (let roundIndex = 0; roundIndex < config.totalRounds; roundIndex += 1) {
    if (availableSnapshots.length === 0) break

    const subset = pickRandomSubset(availableSnapshots, eventsPerRound)
    const shuffled = shuffle(subset.map((event) => event.id))
    const correctOrder = [...subset]
      .sort((a, b) => compareFuzzyDate('asc', new FuzzyDate(a.date), new FuzzyDate(b.date)))
      .map((event) => event.id)

    rounds.push({
      id: uuidv4(),
      eventIds: subset.map((event) => event.id),
      shuffledEventIds: shuffled,
      correctEventIds: correctOrder,
      events: subset,
      status: roundIndex === 0 ? 'active' : 'pending',
      attempts: 0,
      failures: [],
      lastSubmittedOrder: null,
      startedAt: roundIndex === 0 ? Date.now() : undefined,
      deadline: roundIndex === 0 ? Date.now() + config.timeLimitSeconds * 1000 : undefined,
      completedAt: undefined,
      revealedEventIds: [],
    })
  }

  return rounds
}

export const clampConfig = (config: QuizConfig): QuizConfig => {
  return {
    eventsPerRound: Math.min(
      QUIZ_LIMITS.maxEventsPerRound,
      Math.max(QUIZ_LIMITS.minEventsPerRound, Math.round(config.eventsPerRound)),
    ),
    totalRounds: Math.min(
      QUIZ_LIMITS.maxRounds,
      Math.max(QUIZ_LIMITS.minRounds, Math.round(config.totalRounds)),
    ),
    timeLimitSeconds: Math.min(
      QUIZ_LIMITS.maxTimeLimit,
      Math.max(QUIZ_LIMITS.minTimeLimit, Math.round(config.timeLimitSeconds)),
    ),
  }
}
