import { createI18n } from 'vue-i18n'
import { ref, watch } from 'vue'
import zhCN from './locales/zh-CN'
import enUS from './locales/en-US'
import type { Language } from '@/types/core'

// 创建一个响应式的当前语言变量
export const currentLanguage = ref<Language>('zhCN')

// 从localStorage读取已保存的语言偏好
const savedLanguage = localStorage.getItem('language') as Language | null
if (savedLanguage && (savedLanguage === 'zhCN' || savedLanguage === 'enUS')) {
  currentLanguage.value = savedLanguage
}

// 监听语言变化并保存到localStorage
watch(currentLanguage, (newLang) => {
  localStorage.setItem('language', newLang)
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
