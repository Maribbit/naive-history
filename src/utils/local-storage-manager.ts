/**
 * 本地存储管理工具
 * 用于统一管理应用中的localStorage操作，提高可维护性
 */

import { currentLanguage } from '@/i18n'
import type { Language } from '@/types/core'

// 定义所有localStorage键名，便于维护
export const STORAGE_KEYS = {
  RAILS: 'naive-history-rails',
  THEME: 'naive-history-theme',
  LANGUAGE: 'language',
  // 添加其他可能的存储键
  EXPORT_SETTINGS: 'naive-history-export-settings',
  USER_PREFERENCES: 'naive-history-user-preferences',
} as const

/**
 * 获取所有使用的localStorage键名
 */
export function getAllStorageKeys(): string[] {
  return Object.values(STORAGE_KEYS)
}

/**
 * 检查localStorage中是否存在应用数据
 */
export function hasStorageData(): boolean {
  return getAllStorageKeys().some(key => localStorage.getItem(key) !== null)
}

/**
 * 获取所有localStorage数据的摘要信息
 */
export function getStorageDataSummary() {
  const summary = {
    rails: null as unknown[] | null,
    theme: null as string | null,
    language: null as string | null,
  }

  try {
    // 获取rails数据
    const railsData = localStorage.getItem(STORAGE_KEYS.RAILS)
    if (railsData) {
      summary.rails = JSON.parse(railsData)
    }

    // 获取主题设置
    summary.theme = localStorage.getItem(STORAGE_KEYS.THEME)

    // 获取语言设置
    summary.language = localStorage.getItem(STORAGE_KEYS.LANGUAGE)
  } catch (error) {
    console.warn('Failed to get storage data summary:', error)
  }

  return summary
}

/**
 * 重置指定的localStorage数据
 */
export function resetSpecificStorageData(keys: string[]): void {
  keys.forEach(key => {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error(`Failed to remove localStorage key "${key}":`, error)
    }
  })
}

/**
 * 重置所有应用相关的localStorage数据
 */
export function resetAllStorageData(): void {
  resetSpecificStorageData(getAllStorageKeys())
}

/**
 * 重置本地存储数据并恢复默认设置
 * 这个函数会：
 * 1. 清除所有应用相关的localStorage数据
 * 2. 重置语言为浏览器默认语言
 * 3. 不在这里设置主题，让store自己处理
 */
export async function resetLocalStorageData(): Promise<void> {
  try {
    // 清除所有localStorage数据
    resetAllStorageData()

    // 重置语言设置为浏览器默认语言
    const browserLang = detectBrowserLanguage()
    currentLanguage.value = browserLang
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, browserLang)

    console.log('Local storage data has been reset successfully')
  } catch (error) {
    console.error('Failed to reset local storage data:', error)
    throw error
  }
}

/**
 * 获取存储数据的详细信息，用于UI显示
 */
export function getStorageDataInfo() {
  const railsData = localStorage.getItem(STORAGE_KEYS.RAILS)
  const railsCount = railsData ? JSON.parse(railsData).length : 0

  return {
    railsCount,
    hasTheme: localStorage.getItem(STORAGE_KEYS.THEME) !== null,
    hasLanguage: localStorage.getItem(STORAGE_KEYS.LANGUAGE) !== null,
    totalKeys: getAllStorageKeys().filter(key => localStorage.getItem(key) !== null).length
  }
}

/**
 * 根据浏览器语言设置检测默认语言
 */
function detectBrowserLanguage(): Language {
  const browserLang = navigator.language || navigator.languages?.[0]

  if (browserLang) {
    // 检查是否为中文相关语言
    if (browserLang.startsWith('zh')) {
      return 'zhCN'
    }
    // 默认为英文
    return 'enUS'
  }

  // 如果无法检测到语言，默认为中文
  return 'zhCN'
}

/**
 * 备份当前localStorage数据
 * 返回一个包含所有应用数据的对象
 */
export function backupStorageData(): Record<string, string | null> {
  const backup: Record<string, string | null> = {}

  getAllStorageKeys().forEach(key => {
    backup[key] = localStorage.getItem(key)
  })

  return backup
}

/**
 * 从备份数据恢复localStorage
 */
export function restoreStorageData(backup: Record<string, string | null>): void {
  Object.entries(backup).forEach(([key, value]) => {
    if (value !== null) {
      localStorage.setItem(key, value)
    } else {
      localStorage.removeItem(key)
    }
  })
}
