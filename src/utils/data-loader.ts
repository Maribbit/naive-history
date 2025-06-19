import { FuzzyDate } from 'fuzzy-date-ts'
import type { SerializedPerson, SerializedStore, SerializedTag } from '@/types/serialize'
import type { RuntimeEvent, RuntimePerson, RuntimeTag } from '@/types/runtime'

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
  tags: RuntimeTag[]
  createdAt: Date
}

/**
 * 加载历史事件数据
 */
export async function loadHistoricalEvents(): Promise<SerializedStore> {
  try {
    const data = await import('@/data/historical-events.json')
    if (!data) {
      throw new Error(`加载数据集失败`)
    }
    return data.default
  } catch (error) {
    console.error(error)
    throw error
  }
}

/**
 * 将序列化的数据转换为运行时数据
 */
export function convertToRuntimeData(store: SerializedStore): RuntimeData {
  const {events, people, tags} = serializedStoreToRuntime(store)

  return {
    events,
    people,
    tags,
    createdAt: new Date(store.createdAt),
  }
}


function serializedStoreToRuntime(
  store: SerializedStore
): {
  events: RuntimeEvent[];
  people: RuntimePerson[];
  tags: RuntimeTag[];
} {
  const eventRelatedTagsMap = buildEventRelatedTagsMap(store.tags)
  const eventRelatedPeopleMap = buildEventRelatedPeopleMap(store.people)
  const people = store.people.map(serializedPersonToRuntime)
  const tags = store.tags.map(serializedTagToRuntime)
  const peopleMap = new Map<string, RuntimePerson>()
  for (const person of people) {
    peopleMap.set(person.id, person)
  }
  const tagsMap = new Map<string, RuntimeTag>()
  for (const tag of tags) {
    tagsMap.set(tag.id, tag)
  }
  const events: RuntimeEvent[] = store.events.map((event) => {
    return {
      id: event.id,
      date: FuzzyDate.fromString(event.date),
      title: event.title,
      description: event.description,
      participants: eventRelatedPeopleMap.get(event.id)?.map((id) => peopleMap.get(id)!) ?? [],
      tags: eventRelatedTagsMap.get(event.id)?.map((id) => tagsMap.get(id)!) ?? [],
    }
  })
  return {
    events,
    people,
    tags,
  }
}

function buildEventRelatedTagsMap(
  tags: SerializedTag[],
): Map<string, string[]> {
  const map = new Map<string, string[]>()
  for (const tag of tags) {
    if (tag.events) {
      for (const eventId of tag.events) {
        if (!map.has(eventId)) {
          map.set(eventId, [])
        }
        map.get(eventId)?.push(tag.id)
      }
    }
  }
  return map
}

function buildEventRelatedPeopleMap(
  people: SerializedPerson[],
): Map<string, string[]> {
  const map = new Map<string, string[]>()
  for (const person of people) {
    if (person.events) {
      for (const eventId of person.events) {
        if (!map.has(eventId)) {
          map.set(eventId, [])
        }
        map.get(eventId)?.push(person.id)
      }
    }
  }
  return map
}

function serializedPersonToRuntime(
  person: SerializedPerson,
): RuntimePerson {
  return {
    id: person.id,
    name: person.name,
    color: person.color,
    description: person.description,
    birth: person.birth ? FuzzyDate.fromString(person.birth) : undefined,
    death: person.death ? FuzzyDate.fromString(person.death) : undefined,
    type: 'person',
  }
}

function serializedTagToRuntime(
  tag: SerializedTag,
): RuntimeTag {
  return {
    id: tag.id,
    name: tag.name,
    color: tag.color,
    description: tag.description,
    type: 'tag',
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
