import { FuzzyDate } from 'fuzzy-date-ts'
import type { FuzzyDateOptions } from 'fuzzy-date-ts'

export function compareFuzzyDate(order: 'asc' | 'desc', a: FuzzyDate, b: FuzzyDate): number {
  const compareNumber = (x?: number, y?: number) => {
    if (x == null && y == null) return 0;
    if (x == null) return order === 'asc' ? -1 : 1;
    if (y == null) return order === 'asc' ? 1 : -1;
    return order === 'asc' ? x - y : y - x;
  }
  if (a.year !== b.year) {
    return compareNumber(a.year, b.year)
  }
  if (a.month !== b.month) {
    return compareNumber(a.month, b.month)
  }
  if (a.day !== b.day) {
    return compareNumber(a.day, b.day)
  }
  if (a.hour !== b.hour) {
    return compareNumber(a.hour, b.hour)
  }
  if (a.minute !== b.minute) {
    return compareNumber(a.minute, b.minute)
  }
  if (a.second !== b.second) {
    return compareNumber(a.second, b.second)
  }
  if (a.millisecond !== b.millisecond) {
    return compareNumber(a.millisecond, b.millisecond)
  }
  return 0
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
