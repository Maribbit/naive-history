/**
 * 本地化工具函数
 * 提供多语言文本处理和空值处理的功能
 */

import { getLanguagePreference } from '@/i18n'
import type { Language, LocalizedString } from '@/types/core'

/**
 * 获取本地化文本
 * 自动处理空值和多语言文本
 *
 * @param text 本地化文本对象
 * @param defaultValue 默认值，当文本为空时返回
 * @returns 处理后的文本
 */
export function getLocalizedText(
  text: LocalizedString | undefined,
  defaultValue: string = '',
): string {
  if (!text) return defaultValue

  // 获取当前语言偏好顺序
  const languages = getLanguagePreference()

  // 按照偏好顺序查找第一个可用的语言
  for (const lang of languages) {
    if (text[lang]) {
      return text[lang]
    }
  }

  return defaultValue
}

/**
 * 创建本地化文本对象
 * 用于构建多语言文本对象
 *
 * @param texts 语言键值对
 * @returns 本地化文本对象
 */
export function createLocalizedText(texts: Partial<Record<Language, string>>): LocalizedString {
  return texts
}

/**
 * 合并本地化文本
 * 将多个本地化文本对象合并为一个
 *
 * @param texts 本地化文本对象数组
 * @returns 合并后的本地化文本对象
 */
export function mergeLocalizedTexts(...texts: (LocalizedString | undefined)[]): LocalizedString {
  return texts.reduce<LocalizedString>((result, text) => {
    if (!text) return result
    return {
      ...result,
      ...text,
    }
  }, {})
}
