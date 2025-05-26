import type { FuzzyDate } from "fuzzy-date-ts";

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