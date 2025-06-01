import { defineStore } from 'pinia'
import { ref } from 'vue'
import { loadHistoricalEvents, convertToRuntimeData } from '@/utils/data-loader'
import type { RuntimeEvent } from '@/types/runtime'
import { useTagStore } from './tagStore'
import { compareFuzzyDate } from '@/utils/calculation'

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
      const store = await loadHistoricalEvents()
      const runtimeData = convertToRuntimeData(store)

      // 设置标签数据
      tagStore.setPeople(runtimeData.people)
      tagStore.setTags(runtimeData.tags)

      // 设置事件数据
      events.value = runtimeData.events
    } catch (err) {
      error.value = err instanceof Error ? err : new Error('加载事件数据失败')
      console.error('Failed to load events:', err)
    } finally {
      isLoading.value = false
    }
  }

  // 添加新事件
  const addEvent = (event: RuntimeEvent) => {
    events.value.push(event)
    events.value.sort((a, b) => compareFuzzyDate('asc', a.date, b.date))
    return event
  }

  const updateEvent = (data: Partial<RuntimeEvent> & {id: string}) => {
    const eventToUpdate = getEventById(data.id)
    if (eventToUpdate) Object.assign(eventToUpdate, data)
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
    loadEvents,
    addEvent,
    updateEvent,
    getEventById,
    filterEvents,
  }
})
