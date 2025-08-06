import type { RuntimeEvent } from '@/types/runtime'
import type { GameEvent, TimeLabel } from '@/types/game'
import { compareFuzzyDate } from '@/utils/date-util'
import { FuzzyDate } from 'fuzzy-date-ts'

/**
 * 游戏核心逻辑模块
 * 负责处理游戏的核心算法和业务逻辑
 */
export class GameEngine {
  /**
   * 验证游戏配置是否有效
   */
  static validateGameConfig(eventsPerRound: number, totalRounds: number, totalEvents: number): {
    valid: boolean
    errors: string[]
  } {
    const errors: string[] = []

    if (eventsPerRound < 3 || eventsPerRound > Math.min(7, totalEvents)) {
      errors.push(`每轮事件数量应在 3 到 ${Math.min(7, totalEvents)} 之间`)
    }

    if (totalRounds < 5 || totalRounds > 20) {
      errors.push('游戏轮数应在 5 到 20 之间')
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  /**
   * 基于权重的事件选择算法
   */
  static selectEventsByWeight(
    events: RuntimeEvent[],
    count: number,
    weights: Map<string, number>
  ): RuntimeEvent[] {
    if (events.length <= count) {
      return [...events]
    }

    const selected: RuntimeEvent[] = []
    const available = [...events]

    for (let i = 0; i < count && available.length > 0; i++) {
      const totalWeight = available.reduce((sum, event) =>
        sum + (weights.get(event.id) ?? 1.0), 0)

      let random = Math.random() * totalWeight
      let selectedIndex = 0

      for (let j = 0; j < available.length; j++) {
        const weight = weights.get(available[j].id) ?? 1.0
        random -= weight
        if (random <= 0) {
          selectedIndex = j
          break
        }
      }

      selected.push(available[selectedIndex])
      available.splice(selectedIndex, 1)
    }

    return selected
  }

  /**
   * 生成打乱的时间标签
   */
  static generateShuffledTimeLabels(events: RuntimeEvent[]): TimeLabel[] {
    const fuzzyDates = events.map(event => event.date)
    
    // Fisher-Yates 洗牌算法
    const shuffled = [...fuzzyDates]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    
    return shuffled.map((fuzzyDate, index) => ({
      id: `time-label-${index}-${Date.now()}`,
      date: fuzzyDate,
      isAssigned: false
    }))
  }  /**
   * 计算答案的正确性
   */
  static evaluateAnswers(gameEvents: GameEvent[]): {
    correctCount: number
    score: number
    results: Array<{ eventId: string, isCorrect: boolean, correctDate: FuzzyDate, userDate?: FuzzyDate }>
  } {
    let correctCount = 0
    const results = gameEvents.map(gameEvent => {
      const correctFuzzyDate = gameEvent.event.date
      const userFuzzyDate = gameEvent.userAssignedDate
      
      let isCorrect = false
      if (userFuzzyDate) {
        // 使用FuzzyDate比较，判断是否完全相等
        isCorrect = compareFuzzyDate('asc', correctFuzzyDate, userFuzzyDate) === 0
        
        if (isCorrect) {
          correctCount++
        }
      }
      
      return {
        eventId: gameEvent.id,
        isCorrect,
        correctDate: correctFuzzyDate,
        userDate: userFuzzyDate
      }
    })
    
    const score = gameEvents.length > 0 ? correctCount / gameEvents.length : 0
    
    return {
      correctCount,
      score,
      results
    }
  }

  /**
   * 更新事件权重的算法
   */
  static updateEventWeights(
    weights: Map<string, number>,
    roundResults: Array<{ eventId: string, isCorrect: boolean }>
  ): void {
    const CORRECT_MULTIPLIER = 0.7  // 答对后降低权重
    const INCORRECT_MULTIPLIER = 1.5  // 答错后提高权重
    const MIN_WEIGHT = 0.1
    const MAX_WEIGHT = 3.0

    roundResults.forEach(result => {
      const currentWeight = weights.get(result.eventId) ?? 1.0
      let newWeight: number

      if (result.isCorrect) {
        newWeight = Math.max(MIN_WEIGHT, currentWeight * CORRECT_MULTIPLIER)
      } else {
        newWeight = Math.min(MAX_WEIGHT, currentWeight * INCORRECT_MULTIPLIER)
      }

      weights.set(result.eventId, newWeight)
    })
  }

  /**
   * 计算总体游戏统计
   */
  static calculateGameStats(rounds: Array<{ score: number, events: GameEvent[] }>) {
    if (rounds.length === 0) {
      return {
        averageScore: 0,
        totalCorrect: 0,
        totalAttempts: 0,
        accuracy: 0
      }
    }

    const totalScore = rounds.reduce((sum, round) => sum + round.score, 0)
    const averageScore = totalScore / rounds.length

    const totalCorrect = rounds.reduce((sum, round) =>
      sum + round.events.filter(e => e.isCorrect === true).length, 0)

    const totalAttempts = rounds.reduce((sum, round) => sum + round.events.length, 0)

    const accuracy = totalAttempts > 0 ? totalCorrect / totalAttempts : 0

    return {
      averageScore,
      totalCorrect,
      totalAttempts,
      accuracy
    }
  }

  /**
   * 检查游戏是否可以继续
   */
  static canContinueGame(
    completedRounds: number,
    totalRounds: number,
    availableEvents: number,
    eventsPerRound: number
  ): boolean {
    return completedRounds < totalRounds && availableEvents >= eventsPerRound
  }
}
