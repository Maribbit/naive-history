import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { registerResetHandler, registerStorageKey } from '@/utils/local-storage-manager'

export type ThemeMode = 'dark' | 'light'

const THEME_STORAGE_KEY = 'naive-history-theme'
let isRegistered = false

registerStorageKey(THEME_STORAGE_KEY)

export const useThemeStore = defineStore('theme', () => {
  // Initialize theme from localStorage, default to 'dark'
  const theme = ref<ThemeMode>(getInitialTheme())

  if (!isRegistered) {
    registerResetHandler(() => {
      const store = useThemeStore()
      store.setTheme('light')
    })
    isRegistered = true
  }

  // Computed property for backward compatibility
  const isDark = computed(() => theme.value === 'dark')

  watch(
    theme,
    (value) => {
      localStorage.setItem(THEME_STORAGE_KEY, value)
    },
    { immediate: true },
  )

  function getInitialTheme(): ThemeMode {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved && (saved === 'dark' || saved === 'light')) {
      return saved as ThemeMode
    }

    return 'light' // Default to dark theme
  }

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  function setTheme(newTheme: ThemeMode) {
    theme.value = newTheme
  }

  return {
    theme,
    isDark,
    toggleTheme,
    setTheme,
  }
})
