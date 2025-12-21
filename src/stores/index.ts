import { createPinia } from 'pinia'

export const pinia = createPinia()

// Export all stores
export { useEventStore } from './eventStore'
export { useRailStore } from './railStore'
export { useTagStore } from './tagStore'
export { useDrawerStore } from './drawerStore'
export { useHoverEventStore } from './hoverEventStore'
export { useDragTagStore } from './dragTagStore'
export { useGlobalTimelineStore } from './globalTimelineStore'
export { useThemeStore } from './themeStore'
export { useDeviceStore } from './deviceStore'
export { useQuizStore } from './quizStore'
