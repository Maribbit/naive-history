import { createI18n } from 'vue-i18n'
import { ref, watch } from 'vue'
import zhCN from './locales/zh-CN'
import enUS from './locales/en-US'
import type { Language } from '@/types/core'
import { registerResetHandler, registerStorageKey } from '@/utils/local-storage-manager'

const LANGUAGE_STORAGE_KEY = 'language'

// 根据浏览器语言设置检测默认语言
function detectBrowserLanguage(): Language {
  // 获取浏览器语言设置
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

// 创建一个响应式的当前语言变量
export const currentLanguage = ref<Language>(detectBrowserLanguage())

// 从localStorage读取已保存的语言偏好（覆盖浏览器检测的语言）
const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY) as Language | null
if (savedLanguage && (savedLanguage === 'zhCN' || savedLanguage === 'enUS')) {
  currentLanguage.value = savedLanguage
}

registerStorageKey(LANGUAGE_STORAGE_KEY)
registerResetHandler(() => {
  currentLanguage.value = detectBrowserLanguage()
})

// 监听语言变化并保存到localStorage
watch(currentLanguage, (newLang) => {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang)
  i18n.global.locale.value = newLang
})

// 获取当前语言偏好顺序
export function getLanguagePreference(): Language[] {
  return currentLanguage.value === 'zhCN' ? ['zhCN', 'enUS'] : ['enUS', 'zhCN']
}

// 切换语言
export function toggleLanguage() {
  currentLanguage.value = currentLanguage.value === 'zhCN' ? 'enUS' : 'zhCN'
}

// 创建i18n实例
export const i18n = createI18n({
  legacy: false, // 使用组合式API
  locale: currentLanguage.value,
  fallbackLocale: 'enUS',
  messages: {
    zhCN,
    enUS,
  },
})
