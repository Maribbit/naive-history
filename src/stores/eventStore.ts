import { defineStore } from 'pinia'
import { ref } from 'vue'
import { loadHistoricalEvents, convertToRuntimeData } from '@/utils/data-loader'
import type { RuntimeEvent } from '@/types/runtime'
import { useTagStore } from './tagStore'

export const useEventStore = defineStore('events', () => {
  // 获取标签存储
  const tagStore = useTagStore()

  // 状态
  const events = ref<RuntimeEvent[]>([])
  const isLoading = ref(false)
  const error = ref<Error | null>(null)
  const createdAt = ref<Date | null>(null)

  // 加载事件数据
  const loadEvents = async () => {
    if (events.value.length > 0) return // 已加载过数据则不重复加载

    isLoading.value = true
    error.value = null

    try {
      const store = await loadHistoricalEvents()
      const runtimeData = convertToRuntimeData(store)

      // 设置标签数据
      tagStore.setPeople(runtimeData.people)
      tagStore.setLocations(runtimeData.locations)
      tagStore.setTags(runtimeData.tags)

      // 设置事件数据
      events.value = runtimeData.events
      createdAt.value = runtimeData.createdAt
    } catch (err) {
      error.value = err instanceof Error ? err : new Error('加载事件数据失败')
      console.error('Failed to load events:', err)
    } finally {
      isLoading.value = false
    }
  }

  // 添加新事件
  const addEvent = (event: RuntimeEvent) => {
    // 添加到事件列表
    events.value.push(event)

    // 按日期排序（较早的日期在前）
    events.value.sort((a, b) => {
      // 如果日期未指定，将其视为最早的日期
      if (!a.date.year && !b.date.year) return 0
      if (!a.date.year) return -1
      if (!b.date.year) return 1

      // 比较年份
      if (a.date.year !== b.date.year) {
        return a.date.year - b.date.year
      }

      // 如果年份相同，比较月份
      if (a.date.month !== b.date.month) {
        if (!a.date.month) return -1
        if (!b.date.month) return 1
        return a.date.month - b.date.month
      }

      // 如果月份也相同，比较日期
      if (!a.date.day) return -1
      if (!b.date.day) return 1
      return a.date.day - b.date.day
    })

    // 可以在这里添加保存到本地存储的逻辑
    return event
  }

  // 根据ID获取事件
  const getEventById = (id: string) => {
    return events.value.find((event) => event.id === id)
  }

  // 筛选事件
  const filterEvents = (filterFn: (event: RuntimeEvent) => boolean) => {
    return events.value.filter(filterFn)
  }

  return {
    events,
    isLoading,
    error,
    createdAt,
    loadEvents,
    addEvent,
    getEventById,
    filterEvents,
  }
})
