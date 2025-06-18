import { FuzzyDate } from 'fuzzy-date-ts'
import type { FuzzyDateOptions } from 'fuzzy-date-ts'
import type { RuntimeEvent, RuntimePerson } from '@/types/runtime'
import type {
  SerializedEvent,
  SerializedPerson,
} from '@/types/serialize'

/**
 * 将运行时事件转换为序列化事件
 */
export function runtimeToSerialized(event: RuntimeEvent): SerializedEvent {
  return {
    id: event.id,
    date: event.date.toString(),
    title: event.title,
    description: event.description,
    participants: event.participants.map((p) => p.id),
    tags: event.tags.map((t) => t.id),
  }
}

/**
 * 将序列化事件转换为运行时事件
 * @param event 序列化事件
 * @param participants 参与者列表
 * @param tags 标签列表
 */
export function serializedToRuntime(
  event: SerializedEvent,
  participants: RuntimeEvent['participants'],
  tags: RuntimeEvent['tags'],
): RuntimeEvent {
  return {
    id: event.id,
    date: FuzzyDate.fromString(event.date),
    title: event.title,
    description: event.description,
    participants:
      event.participants
        ?.map((id: string) => participants.find((p) => p.id === id)!)
        .filter(Boolean) ?? [],
    tags: event.tags?.map((id: string) => tags.find((t) => t.id === id)!).filter(Boolean) ?? [],
  }
}

export function serializedPersonToRuntime(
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

export function runtimePersonToSerialized(
  person: RuntimePerson,
): SerializedPerson {
  return {
    id: person.id,
    name: person.name,
    color: person.color,
    description: person.description,
    birth: person.birth?.toString(),
    death: person.death?.toString(),
  }
}

/**
 * 将 Date 转换为 FuzzyDate
 * @param date 原生 Date 对象
 * @param precision 精度级别
 */
export function dateToFuzzyDate(
  date: Date,
  precision:
    | 'year'
    | 'month'
    | 'day'
    | 'hour'
    | 'minute'
    | 'second'
    | 'millisecond' = 'millisecond',
): FuzzyDate {
  const options: FuzzyDateOptions = { year: date.getFullYear() }

  if (precision === 'year') return new FuzzyDate(options)

  options.month = date.getMonth() + 1 // JavaScript 月份从 0 开始索引
  if (precision === 'month') return new FuzzyDate(options)

  options.day = date.getDate()
  if (precision === 'day') return new FuzzyDate(options)

  options.hour = date.getHours()
  if (precision === 'hour') return new FuzzyDate(options)

  options.minute = date.getMinutes()
  if (precision === 'minute') return new FuzzyDate(options)

  options.second = date.getSeconds()
  if (precision === 'second') return new FuzzyDate(options)

  options.millisecond = date.getMilliseconds()
  return new FuzzyDate(options)
}

export function fuzzyDateOptionsToDate(options: FuzzyDateOptions): Date {
  const date = new Date(
    options.year,
    (options.month ?? 1) - 1, // 转换为从 0 开始的月份
    options.day ?? 1,
    options.hour ?? 0,
    options.minute ?? 0,
    options.second ?? 0,
    options.millisecond ?? 0,
  )
  date.setFullYear(options.year) // 确保年份正确，修复0-99之间的错误
  return date
}
