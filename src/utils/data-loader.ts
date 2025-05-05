import { FuzzyDate } from 'fuzzy-date-ts'
import type { SerializedStore } from '@/types/serialize'
import type { RuntimeEvent, RuntimePerson, RuntimeLocation, RuntimeTag } from '@/types/runtime'
import { serializedToRuntime } from './converter'

interface ValidationErrorDetails {
  date?: string
  error?: Error
}

/**
 * 数据验证错误类
 */
export class DataValidationError extends Error {
  constructor(
    message: string,
    public readonly details?: ValidationErrorDetails,
  ) {
    super(message)
    this.name = 'DataValidationError'
  }
}

// 存储数据转换结果
export interface RuntimeData {
  events: RuntimeEvent[]
  people: RuntimePerson[]
  locations: RuntimeLocation[]
  tags: RuntimeTag[]
  createdAt: Date
}

/**
 * 加载历史事件数据
 */
export async function loadHistoricalEvents(): Promise<SerializedStore> {
  try {
    const response = await fetch('/src/data/historical-events.json')
    if (!response.ok) {
      throw new Error(`加载历史事件失败: ${response.status} ${response.statusText}`)
    }
    return await response.json()
  } catch (error) {
    console.error('加载历史事件失败:', error)
    throw error
  }
}

/**
 * 将序列化的数据转换为运行时数据
 */
export function convertToRuntimeData(store: SerializedStore): RuntimeData {
  // 先将基础数据转换为运行时格式
  const people = store.people as RuntimePerson[]
  const locations = store.locations as RuntimeLocation[]
  const tags = store.tags as RuntimeTag[]

  // 然后转换事件，建立所有引用关系
  const events = store.events.map((event) => serializedToRuntime(event, people, locations, tags))

  return {
    events,
    people,
    locations,
    tags,
    createdAt: new Date(store.createdAt),
  }
}

/**
 * 验证数据格式
 * @throws DataValidationError 当数据格式不正确时抛出
 */
export function validateStore(store: SerializedStore): void {
  // 验证基本结构
  if (!store.events) {
    throw new DataValidationError('Missing events array')
  }
  if (!store.people) {
    throw new DataValidationError('Missing participants array')
  }
  if (!store.locations) {
    throw new DataValidationError('Missing locations array')
  }
  if (!store.tags) {
    throw new DataValidationError('Missing tags array')
  }

  // 验证事件格式
  for (const [index, event] of store.events.entries()) {
    if (!event.id) {
      throw new DataValidationError(`Event at index ${index} is missing id`)
    }
    if (!event.date) {
      throw new DataValidationError(`Event ${event.id} is missing date`)
    }
    if (!event.title) {
      throw new DataValidationError(`Event ${event.id} is missing title`)
    }
    if (!event.description) {
      throw new DataValidationError(`Event ${event.id} is missing description`)
    }

    // 验证日期格式
    try {
      FuzzyDate.fromString(event.date)
    } catch (error) {
      throw new DataValidationError(`Invalid date format in event ${event.id}`, {
        date: event.date,
        error: error as Error,
      })
    }

    // 验证引用关系
    for (const participantId of event.participants || []) {
      if (!store.people.find((p) => p.id === participantId)) {
        throw new DataValidationError(
          `Event ${event.id} references non-existent person ${participantId}`,
        )
      }
    }

    for (const locationId of event.location || []) {
      if (!store.locations.find((l) => l.id === locationId)) {
        throw new DataValidationError(
          `Event ${event.id} references non-existent location ${locationId}`,
        )
      }
    }

    for (const tagId of event.tags || []) {
      if (!store.tags.find((t) => t.id === tagId)) {
        throw new DataValidationError(`Event ${event.id} references non-existent tag ${tagId}`)
      }
    }

    // 验证多语言字段
    if (!event.title.zhCN && !event.title.enUS) {
      throw new DataValidationError(
        `Event ${event.id} title must have at least one language version`,
      )
    }
    if (!event.description.zhCN && !event.description.enUS) {
      throw new DataValidationError(
        `Event ${event.id} description must have at least one language version`,
      )
    }
  }

  // 验证参与者格式
  for (const [index, person] of store.people.entries()) {
    if (!person.id) {
      throw new DataValidationError(`People at index ${index} is missing id`)
    }
    if (!person.name) {
      throw new DataValidationError(`People ${person.id} is missing name`)
    }
    if (!person.color) {
      throw new DataValidationError(`People ${person.id} is missing color`)
    }
  }

  // 验证地点格式
  for (const [index, location] of store.locations.entries()) {
    if (!location.id) {
      throw new DataValidationError(`Location at index ${index} is missing id`)
    }
    if (!location.name) {
      throw new DataValidationError(`Location ${location.id} is missing name`)
    }
    if (!location.color) {
      throw new DataValidationError(`Location ${location.id} is missing color`)
    }
  }

  // 验证标签格式
  for (const [index, tag] of store.tags.entries()) {
    if (!tag.id) {
      throw new DataValidationError(`Tag at index ${index} is missing id`)
    }
    if (!tag.name) {
      throw new DataValidationError(`Tag ${tag.id} is missing name`)
    }
    if (!tag.color) {
      throw new DataValidationError(`Tag ${tag.id} is missing color`)
    }
  }
}
