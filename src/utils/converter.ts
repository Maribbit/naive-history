import { FuzzyDate } from 'fuzzy-date-ts'
import type { FuzzyDateOptions } from 'fuzzy-date-ts'
import type { RuntimeEvent } from '@/types/runtime'
import type {
  SerializedEvent,
  SerializedParticipant,
  SerializedLocation,
  SerializedTag,
} from '@/types/serialize'
import type { Language, LocalizedString } from '@/types/core'

/**
 * 将运行时事件转换为序列化事件
 */
export function runtimeToSerialized(event: RuntimeEvent): SerializedEvent {
  return {
    id: event.id,
    date: fuzzyDateToDate(event.date).toISOString(),
    title: event.title,
    description: event.description,
    participants: event.participants.map((p: SerializedParticipant) => p.id),
    location: event.location.map((l: SerializedLocation) => l.id),
    tags: event.tags.map((t: SerializedTag) => t.id),
  }
}

/**
 * 将序列化事件转换为运行时事件
 * @param event 序列化事件
 * @param participants 参与者列表
 * @param locations 地点列表
 * @param tags 标签列表
 */
export function serializedToRuntime(
  event: SerializedEvent,
  participants: RuntimeEvent['participants'],
  locations: RuntimeEvent['location'],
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
    location:
      event.location?.map((id: string) => locations.find((l) => l.id === id)!).filter(Boolean) ??
      [],
    tags: event.tags?.map((id: string) => tags.find((t) => t.id === id)!).filter(Boolean) ?? [],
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

/**
 * 将 FuzzyDate 转换为 Date（使用最早可能的时间）
 */
export function fuzzyDateToDate(fuzzyDate: FuzzyDate): Date {
  const earliest = fuzzyDate.getEarliestPaddingOptions()
  return new Date(
    earliest.year,
    earliest.month - 1, // 转换为从 0 开始的月份
    earliest.day,
    earliest.hour,
    earliest.minute,
    earliest.second,
    earliest.millisecond,
  )
}

/**
 * 获取第一个可用的语言文本
 * 根据当前语言偏好顺序查找第一个可用的语言
 *
 * @param text 本地化文本对象
 * @returns 第一个可用的语言文本，如果没有则返回 undefined
 */
export function getFirstAvailableLanguage(text: LocalizedString): string | undefined {
  // 获取当前语言偏好顺序
  const languages: Language[] = ['zhCN', 'enUS'] // TODO: 从配置或用户设置中获取

  // 按顺序查找第一个可用的语言
  for (const lang of languages) {
    if (text[lang]) {
      return text[lang]
    }
  }

  return undefined
}

/**
 * 检查本地化字符串是否完整（所有语言都有值）
 */
export function isLocalizedStringComplete(
  localizedString: Record<Language, string | undefined>,
): boolean {
  return Object.values(localizedString).every((text) => text !== undefined)
}
