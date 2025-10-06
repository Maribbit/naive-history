import type { LocalizedString } from './core'
import type { FuzzyDateOptions } from 'fuzzy-date-ts'

export type QuizPhase = 'config' | 'playing' | 'completed'

export interface QuizConfig {
  eventsPerRound: number
  totalRounds: number
  timeLimitSeconds: number
}

export type RoundFailureReason = 'incorrect' | 'timeout'

export interface QuizEventSnapshot {
  id: string
  title: LocalizedString
  description: LocalizedString
  date: FuzzyDateOptions
}

export interface QuizRound {
  id: string
  eventIds: string[]
  shuffledEventIds: string[]
  correctEventIds: string[]
  events: QuizEventSnapshot[]
  status: 'pending' | 'active' | 'passed'
  attempts: number
  failures: RoundFailureReason[]
  lastSubmittedOrder: string[] | null
  startedAt?: number
  deadline?: number | null
  completedAt?: number
  revealedEventIds: string[]
}

export interface QuizMetrics {
  totalRounds: number
  correctRounds: number
  failedAttempts: number
  totalTimeMs: number
}

export interface QuizSession {
  railId: string
  phase: QuizPhase
  config: QuizConfig
  eventSnapshots: Record<string, QuizEventSnapshot>
  rounds: QuizRound[]
  currentRoundIndex: number
  metrics: QuizMetrics
  createdAt: number
  updatedAt: number
  startedAt?: number
  finishedAt?: number
}
