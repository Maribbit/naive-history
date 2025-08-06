import type { RuntimeEvent } from './runtime'
import { FuzzyDate } from 'fuzzy-date-ts'

// 游戏状态枚举
export enum GameState {
  IDLE = 'idle',           // 未开始
  SETTINGS = 'settings',   // 设置界面
  PLAYING = 'playing',     // 游戏中
  REVIEW = 'review',       // 答案展示
  FINISHED = 'finished'    // 游戏结束
}

// 游戏配置
export interface GameConfig {
  eventsPerRound: number  // 每轮事件数量 k (3-7)
  totalRounds: number     // 总轮数 r (5-20)
}

// 游戏轮次数据
export interface GameRound {
  roundNumber: number
  events: GameEvent[]
  score: number           // 本轮得分 (0-1)
  isCompleted: boolean
}

// 游戏事件（包含游戏相关状态）
export interface GameEvent {
  id: string
  event: RuntimeEvent
  userAssignedDate?: FuzzyDate    // 用户分配的时间（使用FuzzyDate保持精度）
  isCorrect?: boolean        // 是否答对
  selectionProbability: number  // 被选中的概率权重
}

// 时间标签
export interface TimeLabel {
  id: string
  date: FuzzyDate              // 使用FuzzyDate代替Date
  isAssigned: boolean          // 是否已被分配
  assignedToEventId?: string
}

// 游戏统计
export interface GameStats {
  totalScore: number       // 总分（所有轮次平均）
  roundsCompleted: number
  correctAnswers: number
  totalAnswers: number
}
