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
      tagStore.setParticipants(runtimeData.participants)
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

  // 根据ID获取事件
  const getEventById = (id: string) => {
    return events.value.find((event) => event.id === id)
  }

  // 筛选事件
  const filterEvents = (filterFn: (event: RuntimeEvent) => boolean) => {
    return events.value.filter(filterFn)
  }

  // 按日期排序事件
  const sortEventsByDate = (ascending = true) => {
    // 对于FuzzyDate对象，比较年、月、日
    events.value.sort((a, b) => {
      const compareYears = a.date.year - b.date.year
      if (compareYears !== 0) return ascending ? compareYears : -compareYears

      const monthA = a.date.month || 0
      const monthB = b.date.month || 0
      const compareMonths = monthA - monthB
      if (compareMonths !== 0) return ascending ? compareMonths : -compareMonths

      const dayA = a.date.day || 0
      const dayB = b.date.day || 0
      const compareDays = dayA - dayB
      return ascending ? compareDays : -compareDays
    })
  }

  return {
    events,
    isLoading,
    error,
    createdAt,
    loadEvents,
    getEventById,
    filterEvents,
    sortEventsByDate,
  }
})
