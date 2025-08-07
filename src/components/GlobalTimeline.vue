<template>
  <div
    class="global-timeline"
    :style="{
      borderColor: themeVars.borderColor,
      backgroundColor: themeVars.cardColor,
    }"
  >
    <!-- 顶部最早年份 -->
    <div class="year-label top" :style="{ color: themeVars.textColor2 }">
      {{ globalTimeRange.earliestYear }}
    </div>

    <!-- 可视化区域 -->
    <div class="timeline-visualization" ref="timelineContainer">
      <svg
        class="timeline-svg"
        :width="TIMELINE_WIDTH"
        :height="timelineHeight"
        preserveAspectRatio="none"
      >
        <!-- 轨道时间范围矩形 -->
        <rect
          v-for="(range, index) in railTimeRanges"
          :key="range.railId"
          :x="getRailXPosition(index)"
          :y="mapYearToPosition(range.earliestYear)"
          :width="RAIL_WIDTH"
          :height="
            Math.max(2, mapYearToPosition(range.latestYear) - mapYearToPosition(range.earliestYear))
          "
          :fill="getFillColor(range)"
          :opacity="1"
          class="rail-rect"
        />

        <!-- 悬浮事件位置指示器 -->
        <line
          v-if="hoveringEventPosition !== null"
          :x1="0"
          :x2="TIMELINE_WIDTH"
          :y1="hoveringEventPosition"
          :y2="hoveringEventPosition"
          :stroke="themeVars.primaryColor"
          stroke-width="2"
          class="hover-event-indicator"
        />
      </svg>
    </div>

    <!-- 底部最晚年份 -->
    <div class="year-label bottom" :style="{ color: themeVars.textColor2 }">
      {{ globalTimeRange.latestYear }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useThemeVars } from 'naive-ui'
import { useGlobalTimelineStore } from '@/stores/globalTimelineStore'
import { useHoverEventStore } from '@/stores/hoverEventStore'
import { useElementHeight } from '@/composables/useElementSize'
import { fuzzyDateOptionsToDate } from '@/utils/date-util'
import type { RailTimeRange } from '@/stores/globalTimelineStore'

const themeVars = useThemeVars()
const globalTimelineStore = useGlobalTimelineStore()
const hoverEventStore = useHoverEventStore()

// 常量定义
const TIMELINE_WIDTH = 24
const RAIL_WIDTH = 3

// 响应式引用
const timelineContainer = ref<HTMLElement>()
const timelineHeight = useElementHeight(timelineContainer)

// 从store获取计算属性和状态
const railTimeRanges = computed(() => globalTimelineStore.railTimeRanges)
const globalTimeRange = computed(() => globalTimelineStore.globalTimeRange)
const hoveredRailId = computed(() => globalTimelineStore.hoveredRailId)
const hoveringEvent = computed(() => hoverEventStore.hoveringEvent)

// 计算悬浮事件在全局时间轴上的位置
const hoveringEventPosition = computed(() => {
  if (!hoveringEvent.value) return null

  // 获取悬浮事件的时间戳
  const eventTimestamp = fuzzyDateOptionsToDate(
    hoveringEvent.value.date.getEarliestPaddingOptions(),
  ).valueOf()

  // 将时间戳转换为年份
  const eventYear = new Date(eventTimestamp).getFullYear()

  // 映射到位置
  return mapYearToPosition(eventYear)
})

// 将年份映射到SVG位置
const mapYearToPosition = (year: number) => {
  const { earliestYear, latestYear } = globalTimeRange.value
  if (earliestYear === latestYear) return timelineHeight.value / 2

  const ratio = (year - earliestYear) / (latestYear - earliestYear)
  return ratio * timelineHeight.value
}

// 获取轨道的X位置
const getRailXPosition = (index: number) => {
  const totalRails = railTimeRanges.value.length
  if (totalRails === 0) return (TIMELINE_WIDTH - RAIL_WIDTH) / 2

  if (totalRails === 1) return (TIMELINE_WIDTH - RAIL_WIDTH) / 2

  // 多个轨道时，均匀分布并居中
  const totalRailsWidth = totalRails * RAIL_WIDTH
  const totalSpacing = TIMELINE_WIDTH - totalRailsWidth
  const spacing = totalSpacing / (totalRails + 1)

  return spacing + index * (RAIL_WIDTH + spacing)
}

// 获取填充颜色，实现悬浮效果
const getFillColor = (range: RailTimeRange) => {
  if (range.eventCount === 0) {
    // 没有事件的轨道使用较淡的颜色
    return themeVars.value.textColor3
  }

  // 如果有悬浮的轨道，只有被悬浮的轨道使用主色
  if (hoveredRailId.value !== null) {
    return hoveredRailId.value === range.railId
      ? themeVars.value.primaryColor
      : themeVars.value.borderColor
  }

  // 默认使用边框颜色
  return themeVars.value.borderColor
}
</script>

<style scoped>
.global-timeline {
  width: 32px;
  height: 100%;
  border-left: 1px solid;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 1px;
  z-index: 5;
}

.year-label {
  font-size: 10px;
  font-weight: 500;
  text-align: center;
  flex-shrink: 0;
  line-height: 1.2;
  padding: 2px 0;
}

.year-label.top {
  margin-bottom: 4px;
}

.year-label.bottom {
  margin-top: 4px;
}

.timeline-visualization {
  flex: 1;
  width: 100%;
  min-height: 0;
  display: flex;
  justify-content: center;
  align-items: stretch;
}

.timeline-svg {
  background: transparent;
}

.rail-rect {
  transition: fill 0.2s ease-in-out;
}

.hover-event-indicator {
  transition: all 0.15s ease-in-out;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1));
}
</style>
