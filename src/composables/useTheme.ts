import { useThemeVars } from 'naive-ui'

export function useTheme() {
  const themeVars = useThemeVars()

  return {
    themeVars,
  }
}
