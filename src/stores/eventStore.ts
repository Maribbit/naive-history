import { defineStore } from 'pinia'
import { ref } from 'vue'
import { loadHistoricalEvents, loadEventColumnLinks, convertToRuntimeData } from '@/utils/data-loader'
import type { RuntimeEvent } from '@/types/runtime'
import { useTagStore } from './tagStore'

export const useEventStore = defineStore('events', () => {
  // 获取标签存储
  const tagStore = useTagStore()

  // 状态
  const events = ref<RuntimeEvent[]>([])
  const isLoading = ref(false)
  const error = ref<Error | null>(null)

  // 加载事件数据
  const loadEvents = async () => {
    if (events.value.length > 0) return // 已加载过数据则不重复加载

    isLoading.value = true
    error.value = null

    try {
      const [store, eventColumnLinksMap] = await Promise.all([
        loadHistoricalEvents(),
        loadEventColumnLinks(),
      ])

      const runtimeData = convertToRuntimeData(store, eventColumnLinksMap)

      tagStore.setAllTags([...runtimeData.tags])

      // 设置事件数据
      events.value = runtimeData.events
    } catch (err) {
      error.value = err instanceof Error ? err : new Error('加载事件数据失败')
      console.error('Failed to load events:', err)
    } finally {
      isLoading.value = false
    }
  }

  // 根据ID获取事件
  const getEventById = (id: string) => {
    return events.value.find((event) => event.id === id)
  }

  return {
    events,
    isLoading,
    error,
    loadEvents,
    getEventById,
  }
})
