import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { GameState, type GameConfig, type GameRound, type GameEvent, type TimeLabel, type GameStats } from '@/types/game'
import { useEventStore } from './eventStore'
import type { RuntimeEvent } from '@/types/runtime'
import { compareFuzzyDate } from '@/utils/date-util'

export const useGameStore = defineStore('game', () => {
  // 依赖注入
  const eventStore = useEventStore()

  // 状态
  const gameState = ref<GameState>(GameState.IDLE)
  const config = ref<GameConfig>({ eventsPerRound: 5, totalRounds: 10 })
  const currentRound = ref<GameRound | null>(null)
  const completedRounds = ref<GameRound[]>([])
  const timeLabels = ref<TimeLabel[]>([])
  const gameEvents = ref<RuntimeEvent[]>([]) // 当前游戏使用的事件集合

  // 事件概率权重（用于智能选择）
  const eventWeights = ref<Map<string, number>>(new Map())  // 计算属性
  const currentRoundNumber = computed(() => completedRounds.value.length + 1)

  const isGameActive = computed(() =>
    gameState.value === GameState.PLAYING ||
    gameState.value === GameState.REVIEW
  )

  const gameStats = computed<GameStats>(() => {
    const rounds = completedRounds.value
    if (rounds.length === 0) {
      return {
        totalScore: 0,
        roundsCompleted: 0,
        correctAnswers: 0,
        totalAnswers: 0
      }
    }

    const totalScore = rounds.reduce((sum, round) => sum + round.score, 0) / rounds.length
    const correctAnswers = rounds.reduce((sum, round) =>
      sum + round.events.filter(e => e.isCorrect).length, 0)
    const totalAnswers = rounds.reduce((sum, round) => sum + round.events.length, 0)

    return {
      totalScore,
      roundsCompleted: rounds.length,
      correctAnswers,
      totalAnswers
    }
  })

  // 游戏动作
  const startGame = (availableEvents?: RuntimeEvent[]) => {
    // 如果提供了可用事件列表，使用它；否则使用全局事件
    const eventsToUse = availableEvents || eventStore.events

    if (eventsToUse.length === 0) {
      console.warn('No events available for game. Please ensure events are loaded.')
      return
    }

    // 存储当前游戏使用的事件集合
    gameEvents.value = eventsToUse
    gameState.value = GameState.SETTINGS
  }

  const initializeGame = (gameConfig: GameConfig) => {
    config.value = gameConfig
    completedRounds.value = []

    // 初始化事件权重（所有可用事件概率相同）
    eventWeights.value.clear()
    gameEvents.value.forEach(event => {
      eventWeights.value.set(event.id, 1.0)
    })

    startNextRound()
  }

  const startNextRound = () => {
    if (completedRounds.value.length >= config.value.totalRounds) {
      finishGame()
      return
    }

    const selectedEvents = selectEventsForRound(config.value.eventsPerRound)
    const gameEvents: GameEvent[] = selectedEvents.map(event => ({
      id: event.id,
      event,
      selectionProbability: eventWeights.value.get(event.id) || 1.0
    }))

    // 生成时间标签
    timeLabels.value = generateTimeLabels(selectedEvents)

    currentRound.value = {
      roundNumber: currentRoundNumber.value,
      events: gameEvents,
      score: 0,
      isCompleted: false
    }

    gameState.value = GameState.PLAYING
  }

  const selectEventsForRound = (count: number): RuntimeEvent[] => {
    const availableEvents = gameEvents.value.slice()
    const selected: RuntimeEvent[] = []

    // 基于权重的加权随机选择
    for (let i = 0; i < count && availableEvents.length > 0; i++) {
      const totalWeight = availableEvents.reduce((sum, event) =>
        sum + (eventWeights.value.get(event.id) || 1.0), 0)

      let random = Math.random() * totalWeight
      let selectedIndex = 0

      for (let j = 0; j < availableEvents.length; j++) {
        random -= eventWeights.value.get(availableEvents[j].id) || 1.0
        if (random <= 0) {
          selectedIndex = j
          break
        }
      }

      selected.push(availableEvents[selectedIndex])
      availableEvents.splice(selectedIndex, 1)
    }

    return selected
  }

  const generateTimeLabels = (events: RuntimeEvent[]): TimeLabel[] => {
    const fuzzyDates = events.map(event => event.date)
    const shuffledDates = [...fuzzyDates].sort(() => Math.random() - 0.5)

    return shuffledDates.map((fuzzyDate, index) => ({
      id: `time-label-${index}-${Date.now()}`,
      date: fuzzyDate,
      isAssigned: false
    }))
  }

  const assignTimeToEvent = (timeLabelId: string, eventId: string) => {
    if (!currentRound.value) return

    const timeLabel = timeLabels.value.find(t => t.id === timeLabelId)
    const gameEvent = currentRound.value.events.find(e => e.id === eventId)

    if (!timeLabel || !gameEvent) return

    // 清除之前的分配
    if (timeLabel.assignedToEventId) {
      const prevEvent = currentRound.value.events.find(e => e.id === timeLabel.assignedToEventId)
      if (prevEvent) {
        prevEvent.userAssignedDate = undefined
      }
    }

    // 清除该事件之前的时间分配
    const prevTimeLabel = timeLabels.value.find(t => t.assignedToEventId === eventId)
    if (prevTimeLabel) {
      prevTimeLabel.isAssigned = false
      prevTimeLabel.assignedToEventId = undefined
    }

    // 新的分配
    timeLabel.isAssigned = true
    timeLabel.assignedToEventId = eventId
    gameEvent.userAssignedDate = timeLabel.date
  }

  const removeTimeFromEvent = (eventId: string) => {
    if (!currentRound.value) return

    const gameEvent = currentRound.value.events.find(e => e.id === eventId)
    const timeLabel = timeLabels.value.find(t => t.assignedToEventId === eventId)

    if (gameEvent) {
      gameEvent.userAssignedDate = undefined
    }

    if (timeLabel) {
      timeLabel.isAssigned = false
      timeLabel.assignedToEventId = undefined
    }
  }

  const submitRound = () => {
    if (!currentRound.value) return

    // 计算正确答案
    let correctCount = 0
    currentRound.value.events.forEach(gameEvent => {
      if (gameEvent.userAssignedDate) {
        const correctFuzzyDate = gameEvent.event.date
        const userFuzzyDate = gameEvent.userAssignedDate

        // 使用FuzzyDate比较，判断是否完全相等
        gameEvent.isCorrect = compareFuzzyDate('asc', correctFuzzyDate, userFuzzyDate) === 0

        if (gameEvent.isCorrect) {
          correctCount++
        }
      } else {
        gameEvent.isCorrect = false
      }
    })

    // 计算本轮得分
    currentRound.value.score = correctCount / config.value.eventsPerRound
    currentRound.value.isCompleted = true

    // 更新事件权重
    updateEventWeights(currentRound.value.events)

    gameState.value = GameState.REVIEW
  }

  const updateEventWeights = (roundEvents: GameEvent[]) => {
    roundEvents.forEach(gameEvent => {
      const currentWeight = eventWeights.value.get(gameEvent.id) || 1.0

      if (gameEvent.isCorrect) {
        // 答对的事件降低选中概率
        eventWeights.value.set(gameEvent.id, Math.max(0.1, currentWeight * 0.7))
      } else {
        // 答错的事件提高选中概率
        eventWeights.value.set(gameEvent.id, Math.min(3.0, currentWeight * 1.5))
      }
    })
  }

  const completeRound = () => {
    if (currentRound.value) {
      completedRounds.value.push({ ...currentRound.value })
      currentRound.value = null
    }

    startNextRound()
  }

  const finishGame = () => {
    gameState.value = GameState.FINISHED
  }

  const resetGame = () => {
    gameState.value = GameState.IDLE
    currentRound.value = null
    completedRounds.value = []
    timeLabels.value = []
    eventWeights.value.clear()
  }

  return {
    // 状态
    gameState,
    config,
    currentRound,
    completedRounds,
    timeLabels,
    gameEvents,

    // 计算属性
    currentRoundNumber,
    isGameActive,
    gameStats,

    // 动作
    startGame,
    initializeGame,
    assignTimeToEvent,
    removeTimeFromEvent,
    submitRound,
    completeRound,
    resetGame
  }
})
