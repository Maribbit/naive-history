/**
 * 本地存储管理工具
 * 用于统一管理应用中的localStorage操作，提高可维护性
 */

const dynamicStorageKeys = new Set<string>()
type ResetHandler = () => void | Promise<void>
const resetHandlers = new Set<ResetHandler>()

export function registerStorageKey(key: string): () => void {
  dynamicStorageKeys.add(key)
  return () => {
    dynamicStorageKeys.delete(key)
  }
}

export function registerResetHandler(handler: ResetHandler): () => void {
  resetHandlers.add(handler)
  return () => {
    resetHandlers.delete(handler)
  }
}

const runResetHandlers = async () => {
  for (const handler of resetHandlers) {
    await handler()
  }
}

/**
 * 获取所有使用的localStorage键名
 */
export function getAllStorageKeys(): string[] {
  return Array.from(dynamicStorageKeys)
}

/**
 * 检查localStorage中是否存在应用数据
 */
export function hasStorageData(): boolean {
  return getAllStorageKeys().some((key) => localStorage.getItem(key) !== null)
}

/**
 * 重置指定的localStorage数据
 */
export function resetSpecificStorageData(keys: string[]): void {
  keys.forEach((key) => {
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
 * 重置本地存储数据并触发各模块的复位逻辑
 * 这个函数会：
 * 1. 清除所有已注册的 localStorage 键
 * 2. 依次调用各模块注册的 reset handler，让模块自行恢复默认状态
 */
export async function resetLocalStorageData(): Promise<void> {
  try {
    // 清除所有localStorage数据
    resetAllStorageData()

    await runResetHandlers()
  } catch (error) {
    console.error('Failed to reset local storage data:', error)
    throw error
  }
}

/**
 * 备份当前localStorage数据
 * 返回一个包含所有应用数据的对象
 */
export function backupStorageData(): Record<string, string | null> {
  const backup: Record<string, string | null> = {}

  getAllStorageKeys().forEach((key) => {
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
