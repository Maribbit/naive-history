import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useEventStore } from './eventStore'
import { useRailStore } from './railStore'
import { hasTagById } from '@/utils/tag-util'
import type { RuntimeEvent } from '@/types/runtime'
import type { EventRail } from './railStore'

export interface RailTimeRange {
  railId: string
  earliestYear: number
  latestYear: number
  eventCount: number
}

// 复用EventsView中的轨道事件获取逻辑
const getRailRelatedEvents = (rail: EventRail, events: RuntimeEvent[]): RuntimeEvent[] => {
  if (events.length === 0) {
    return []
  }

  if (rail.tags.length === 0) {
    return events
  }

  if (rail.tagsRelation === 'disjunctive') {
    return events.filter((event) =>
      rail.tags.some((tag) =>
        tag.type === 'tag' ? hasTagById(event.tags, tag) : hasTagById(event.participants, tag),
      ),
    )
  }

  if (rail.tagsRelation === 'conjunctive') {
    return events.filter((event) =>
      rail.tags.every((tag) =>
        tag.type === 'tag' ? hasTagById(event.tags, tag) : hasTagById(event.participants, tag),
      ),
    )
  }

  return []
}

export const useGlobalTimelineStore = defineStore('globalTimeline', () => {
  const eventStore = useEventStore()
  const railStore = useRailStore()

  // 悬浮的轨道ID
  const hoveredRailId = ref<string | null>(null)

  // 设置悬浮的轨道
  const setHoveredRail = (railId: string | null) => {
    hoveredRailId.value = railId
  }

  // 计算所有轨道的时间范围
  const railTimeRanges = computed((): RailTimeRange[] => {
    if (eventStore.isLoading || eventStore.events.length === 0) {
      return []
    }

    return railStore.rails.map(rail => {
      const railEvents = getRailRelatedEvents(rail, eventStore.events)

      if (railEvents.length === 0) {
        return {
          railId: rail.id,
          earliestYear: new Date().getFullYear(),
          latestYear: new Date().getFullYear(),
          eventCount: 0
        }
      }

      // 计算最早和最晚年份
      const earliestYear = Math.min(
        ...railEvents.map(event =>
          event.date.getEarliestPaddingOptions().year
        )
      )

      const latestYear = Math.max(
        ...railEvents.map(event =>
          event.date.getLatestPaddingOptions().year + 1
        )
      )

      return {
        railId: rail.id,
        earliestYear,
        latestYear,
        eventCount: railEvents.length
      }
    })
  })

  // 计算全局时间范围
  const globalTimeRange = computed(() => {
    const validRanges = railTimeRanges.value.filter(range => range.eventCount > 0)

    if (validRanges.length === 0) {
      const currentYear = new Date().getFullYear()
      return {
        earliestYear: currentYear,
        latestYear: currentYear
      }
    }

    return {
      earliestYear: Math.min(...validRanges.map(range => range.earliestYear)),
      latestYear: Math.max(...validRanges.map(range => range.latestYear))
    }
  })

  return {
    railTimeRanges,
    globalTimeRange,
    hoveredRailId,
    setHoveredRail
  }
})
