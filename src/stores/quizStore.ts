import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { FuzzyDate } from 'fuzzy-date-ts'
import type { RuntimeEvent } from '@/types/runtime'
import type { QuizConfig, QuizSession, QuizRound, RoundFailureReason } from '@/types/quiz'
import { registerStorageKey, registerResetHandler } from '@/utils/local-storage-manager'
import {
  DEFAULT_QUIZ_CONFIG,
  serializeEventSnapshots,
  createRounds,
  clampConfig,
} from '@/utils/quiz'
import { compareFuzzyDate } from '@/utils/date-util'

const QUIZ_STORAGE_KEY = 'naive-history-quiz-sessions'
const TICK_INTERVAL = 500

registerStorageKey(QUIZ_STORAGE_KEY)

type SessionMap = Record<string, QuizSession>

type SubmitPayload = {
  railId: string
  orderedIds: string[]
}

type ConfigUpdate = Partial<QuizConfig>

const now = ref(Date.now())
let ticker: number | null = null

const computeTotalTime = (session: QuizSession) => {
  return session.rounds.reduce((acc, round) => {
    if (round.startedAt && round.completedAt) {
      return acc + (round.completedAt - round.startedAt)
    }
    return acc
  }, 0)
}

const startTicker = () => {
  if (ticker != null) return
  if (typeof window === 'undefined') return

  ticker = window.setInterval(() => {
    now.value = Date.now()
  }, TICK_INTERVAL)
}

const stopTicker = () => {
  if (ticker == null) return
  window.clearInterval(ticker)
  ticker = null
}

startTicker()

export const useQuizStore = defineStore('event-quiz', () => {
  const sessions = ref<SessionMap>({})
  const activeRailId = ref<string | null>(null)

  const loadFromStorage = () => {
    if (typeof window === 'undefined') return
    const serialized = window.localStorage.getItem(QUIZ_STORAGE_KEY)
    if (!serialized) return
    try {
      const parsed = JSON.parse(serialized) as SessionMap
      sessions.value = parsed
    } catch (error) {
      console.warn('[quizStore] Failed to parse stored sessions', error)
      sessions.value = {}
    }
  }

  const persistSessions = (value: SessionMap) => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(value))
    } catch (error) {
      console.warn('[quizStore] Failed to persist sessions', error)
    }
  }

  loadFromStorage()

  watch(
    sessions,
    (value) => {
      persistSessions(value)
    },
    { deep: true },
  )

  const activeSession = computed(() => {
    if (!activeRailId.value) return null
    return sessions.value[activeRailId.value] ?? null
  })

  const currentRound = computed(() => {
    const session = activeSession.value
    if (!session) return null
    return session.rounds[session.currentRoundIndex] ?? null
  })

  const activeTimeRemaining = computed(() => {
    const session = activeSession.value
    if (!session || session.phase !== 'playing') return null
    const round = session.rounds[session.currentRoundIndex]
    if (!round || !round.deadline) return null
    return Math.max(0, round.deadline - now.value)
  })

  const getSessionByRail = (railId: string) => {
    return sessions.value[railId] ?? null
  }

  const getTimeRemainingForRail = (railId: string) => {
    const session = sessions.value[railId]
    if (!session || session.phase !== 'playing') return null
    const round = session.rounds[session.currentRoundIndex]
    if (!round || !round.deadline) return null
    return Math.max(0, round.deadline - now.value)
  }

  const ensureSession = (railId: string) => {
    const existing = sessions.value[railId]
    if (existing) return existing

    const created: QuizSession = {
      railId,
      phase: 'config',
      config: { ...DEFAULT_QUIZ_CONFIG },
      eventSnapshots: {},
      rounds: [],
      currentRoundIndex: 0,
      metrics: {
        totalRounds: 0,
        correctRounds: 0,
        failedAttempts: 0,
        totalTimeMs: 0,
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
      startedAt: undefined,
      finishedAt: undefined,
    }

    sessions.value = {
      ...sessions.value,
      [railId]: created,
    }

    return created
  }

  const syncSessionEvents = (railId: string, events: RuntimeEvent[]) => {
    const session = ensureSession(railId)
    session.eventSnapshots = serializeEventSnapshots(events)
    session.updatedAt = Date.now()
    return session
  }

  const prepareSession = (railId: string, events: RuntimeEvent[]) => {
    syncSessionEvents(railId, events)
    activeRailId.value = railId
  }

  const setActiveRail = (railId: string | null) => {
    activeRailId.value = railId
  }

  const updateConfig = (railId: string, partialConfig: ConfigUpdate) => {
    const session = ensureSession(railId)
    session.config = clampConfig({ ...session.config, ...partialConfig })
    session.updatedAt = Date.now()
  }

  const makeMetricsReset = (session: QuizSession) => {
    session.metrics = {
      totalRounds: 0,
      correctRounds: 0,
      failedAttempts: 0,
      totalTimeMs: 0,
    }
  }

  const restartSession = (railId: string) => {
    const session = ensureSession(railId)
    session.phase = 'config'
    session.rounds = []
    session.currentRoundIndex = 0
    session.startedAt = undefined
    session.finishedAt = undefined
    makeMetricsReset(session)
    session.updatedAt = Date.now()
  }

  const revealNextHint = (round: QuizRound) => {
    const revealedId = round.revealedEventIds[round.revealedEventIds.length - 1]
    const indexOfRevealed = round.shuffledEventIds.indexOf(revealedId)
    const nextId = round.shuffledEventIds[(indexOfRevealed + 1) % round.shuffledEventIds.length]
    round.revealedEventIds = [nextId]
  }

  const handleRoundFailure = (
    session: QuizSession,
    round: QuizRound,
    reason: RoundFailureReason,
  ) => {
    round.failures = [...round.failures, reason]
    revealNextHint(round)
    round.lastSubmittedOrder = round.lastSubmittedOrder ?? []
    if (reason === 'timeout') {
      round.deadline = null
    }
    session.metrics.failedAttempts += 1
    session.updatedAt = Date.now()
  }

  const moveToNextRound = (session: QuizSession) => {
    const nextIndex = session.currentRoundIndex + 1
    if (nextIndex >= session.rounds.length) {
      session.phase = 'completed'
      session.finishedAt = Date.now()
      session.metrics.totalTimeMs = computeTotalTime(session)
      session.updatedAt = Date.now()
      return
    }

    session.currentRoundIndex = nextIndex
    const nextRound = session.rounds[nextIndex]
    nextRound.status = 'active'
    nextRound.startedAt = Date.now()
    nextRound.deadline = Date.now() + session.config.timeLimitSeconds * 1000
    nextRound.revealedEventIds = []
    session.metrics.totalTimeMs = computeTotalTime(session)
    session.updatedAt = Date.now()
  }

  const advanceRound = (railId: string) => {
    const session = sessions.value[railId]
    if (!session) return
    if (session.phase !== 'playing') return
    const round = session.rounds[session.currentRoundIndex]
    if (!round || round.status !== 'passed') return
    moveToNextRound(session)
  }

  const removeSession = (railId: string) => {
    if (!sessions.value[railId]) return
    const updatedSessions = { ...sessions.value }
    delete updatedSessions[railId]
    sessions.value = updatedSessions
    if (activeRailId.value === railId) {
      activeRailId.value = null
    }
  }

  const resetAllSessions = () => {
    sessions.value = {}
    activeRailId.value = null
  }

  const startGame = (railId: string) => {
    const session = ensureSession(railId)
    const snapshots = Object.values(session.eventSnapshots)
    if (snapshots.length === 0) {
      session.rounds = []
      session.phase = 'config'
      session.updatedAt = Date.now()
      return
    }

    const clampedConfig = clampConfig(session.config)
    session.config = clampedConfig

    session.startedAt = Date.now()
    session.finishedAt = undefined

    const rounds = createRounds({
      config: session.config,
      snapshots,
    })

    session.rounds = rounds
    session.currentRoundIndex = rounds.length > 0 ? 0 : 0
    session.phase = rounds.length > 0 ? 'playing' : 'config'
    session.metrics.totalRounds = rounds.length
    session.metrics.correctRounds = 0
    session.metrics.failedAttempts = 0
    session.metrics.totalTimeMs = computeTotalTime(session)
    session.updatedAt = Date.now()
  }

  const submitRound = ({ railId, orderedIds }: SubmitPayload) => {
    const session = sessions.value[railId]
    if (!session) return
    if (session.phase !== 'playing') return

    const round = session.rounds[session.currentRoundIndex]
    if (!round || round.status !== 'active') return

    round.attempts += 1
    round.lastSubmittedOrder = [...orderedIds]

    let isCorrect = false

    if (orderedIds.length === round.correctEventIds.length) {
      const expectedIds = new Set(round.correctEventIds)
      const submittedIds = new Set(orderedIds)
      const hasAllExpected = submittedIds.size === expectedIds.size
      const usesOnlyExpected = orderedIds.every((id) => expectedIds.has(id))

      if (hasAllExpected && usesOnlyExpected) {
        const dateById = new Map(round.events.map((event) => [event.id, new FuzzyDate(event.date)]))
        let previousDate: FuzzyDate | null = null
        let isChronological = true

        for (const id of orderedIds) {
          const currentDate = dateById.get(id)
          if (!currentDate) {
            isChronological = false
            break
          }
          if (previousDate && compareFuzzyDate('asc', previousDate, currentDate) > 0) {
            isChronological = false
            break
          }
          previousDate = currentDate
        }

        isCorrect = isChronological
      }
    }

    if (isCorrect) {
      round.status = 'passed'
      round.completedAt = Date.now()
      round.deadline = null
      round.revealedEventIds = [...round.correctEventIds]
      session.metrics.correctRounds += 1
      session.metrics.totalTimeMs = computeTotalTime(session)
      session.updatedAt = Date.now()
      return
    }

    handleRoundFailure(session, round, 'incorrect')
  }

  watch(
    now,
    (timestamp) => {
      Object.values(sessions.value).forEach((session) => {
        if (session.phase !== 'playing') return
        const round = session.rounds[session.currentRoundIndex]
        if (!round || round.status !== 'active') return
        if (!round.deadline) return
        if (timestamp >= round.deadline) {
          handleRoundFailure(session, round, 'timeout')
        }
      })
    },
    { immediate: true },
  )

  return {
    sessions,
    activeRailId,
    activeSession,
    currentRound,
    activeTimeRemaining,
    prepareSession,
    syncSessionEvents,
    setActiveRail,
    updateConfig,
    startGame,
    submitRound,
    advanceRound,
    restartSession,
    getSessionByRail,
    getTimeRemainingForRail,
    stopTicker,
    removeSession,
    resetAllSessions,
  }
})

registerResetHandler(() => {
  const quizStore = useQuizStore()
  quizStore.resetAllSessions()
})
