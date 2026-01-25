import { FuzzyDate } from 'fuzzy-date-ts'
import type { SerializedStore, SerializedTag } from '@/types/serialize'
import type { RuntimeEvent, RuntimeTag } from '@/types/runtime'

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
  tags: RuntimeTag[]
  createdAt: Date
}

export type EventColumnLinksMap = Record<string, string> // eventId -> link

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
 * 加载事件与专栏文章链接映射
 */
export async function loadEventColumnLinks(): Promise<EventColumnLinksMap> {
  try {
    const data = await import('@/data/event-column-links.json')
    return (data?.default ?? {}) as EventColumnLinksMap
  } catch (error) {
    console.error(error)
    return {}
  }
}

/**
 * 将序列化的数据转换为运行时数据
 */
export function convertToRuntimeData(
  store: SerializedStore,
  eventColumnLinksMap?: EventColumnLinksMap,
): RuntimeData {
  const {events, tags} = serializedStoreToRuntime(store, eventColumnLinksMap)

  return {
    events,
    tags,
    createdAt: new Date(store.createdAt),
  }
}


function serializedStoreToRuntime(
  store: SerializedStore,
  eventColumnLinksMap?: EventColumnLinksMap,
): {
  events: RuntimeEvent[];
  tags: RuntimeTag[];
} {
  const eventRelatedTagsMap = buildEventRelatedTagsMap(store.tags)
  const tags = store.tags.map(serializedTagToRuntime)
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
      tags: eventRelatedTagsMap.get(event.id)?.map((id) => tagsMap.get(id)!) ?? [],
      columnLink: eventColumnLinksMap?.[event.id],
    }
  })
  return {
    events,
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

function serializedTagToRuntime(
  tag: SerializedTag,
): RuntimeTag {
  return {
    id: tag.id,
    name: tag.name,
    color: tag.color,
    description: tag.description,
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
