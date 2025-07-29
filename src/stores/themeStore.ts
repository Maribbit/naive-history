import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type ThemeMode = 'dark' | 'light'

export const useThemeStore = defineStore('theme', () => {
  // Initialize theme from localStorage, default to 'dark'
  const theme = ref<ThemeMode>(getInitialTheme())

  // Computed property for backward compatibility
  const isDark = computed(() => theme.value === 'dark')

  function getInitialTheme(): ThemeMode {
    const saved = localStorage.getItem('naive-history-theme')
    if (saved && (saved === 'dark' || saved === 'light')) {
      return saved as ThemeMode
    }

    return 'light' // Default to dark theme
  }

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    localStorage.setItem('naive-history-theme', theme.value)
  }

  function setTheme(newTheme: ThemeMode) {
    theme.value = newTheme
    localStorage.setItem('naive-history-theme', theme.value)
  }

  return {
    theme,
    isDark,
    toggleTheme,
    setTheme,
  }
})
