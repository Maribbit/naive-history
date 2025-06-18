<template>
  <div class="container">
    <div class="content">
      <div
        class="event-list"
        :style="{
          borderColor: themeVars.borderColor,
          backgroundColor: themeVars.cardColor,
          borderLeftWidth: '1px',
          borderRightWidth: '1px',
        }"
      >
        <div
          class="event-list-header"
          :style="{
            borderColor: themeVars.borderColor,
            backgroundColor: themeVars.cardColor,
            borderBottomWidth: '1px',
            borderBottomStyle: 'solid',
            padding: '1px 0',
            textAlign: 'center',
          }"
        >
          <n-h4>{{ t('panel.all_events') }}</n-h4>
        </div>
        <div class="event-list-body">
          <svg
            ref="timelineSvg"
            class="timeline-svg"
            :width="5"
            style="height: 100%"
            preserveAspectRatio="none"
          >
            <template v-for="(dateInfo, index) in eventsDateList" :key="index">
              <!-- 最早时间刻度 -->
              <line
                :x1="0"
                :x2="3"
                :y1="mapDateToPosition(dateInfo.earliestPadding)"
                :y2="mapDateToPosition(dateInfo.earliestPadding)"
                :stroke="themeVars.textColor3"
                stroke-width="1"
              />
              <!-- 最晚时间刻度 -->
              <line
                :x1="0"
                :x2="3"
                :y1="mapDateToPosition(dateInfo.latestPadding)"
                :y2="mapDateToPosition(dateInfo.latestPadding)"
                :stroke="themeVars.textColor3"
                stroke-width="1"
              />
            </template>
            <!-- 悬停事件指示器 -->
            <polygon
              v-if="hoveringEventEarliestPadding !== null"
              :points="`0,${mapDateToPosition(hoveringEventEarliestPadding)} 5,${mapDateToPosition(hoveringEventEarliestPadding) - 3} 5,${mapDateToPosition(hoveringEventEarliestPadding) + 3}`"
              :fill="themeVars.primaryColor"
              :stroke="themeVars.primaryColor"
              stroke-width="0.5"
            />
          </svg>
          <n-scrollbar>
            <div class="event-list-content">
              <n-spin :show="eventStore.isLoading">
                <div class="events-container">
                  <event-rail-card v-for="event in events" :key="event.id" :event="event" />
                </div>
                <n-empty
                  v-if="eventStore.events.length === 0 && !eventStore.isLoading"
                  :description="t('panel.no_events')"
                />
                <n-result
                  v-if="eventStore.error"
                  status="error"
                  :title="t('panel.loading_failed')"
                  :description="eventStore.error.message"
                />
              </n-spin>
            </div>
          </n-scrollbar>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { NScrollbar, NH4, NSpin, NEmpty, NResult } from 'naive-ui'
import { useThemeVars } from 'naive-ui'
import EventRailCard from '@/components/EventRailCard.vue'
import { useI18n } from 'vue-i18n'
import { useEventStore } from '@/stores/eventStore'
import { storeToRefs } from 'pinia'
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { fuzzyDateOptionsToDate } from '@/utils/converter'
import { useHoverEventStore } from '@/stores/hoverEventStore'

const eventStore = useEventStore()

const { events } = storeToRefs(eventStore)

// SVG模板引用
const timelineSvg = ref<SVGElement>()

// 响应式的SVG高度
const svgHeight = ref(0)

// 更新SVG高度的函数
const updateSvgHeight = () => {
  if (timelineSvg.value) {
    svgHeight.value = timelineSvg.value.clientHeight
  }
}

// 监听窗口大小变化
onMounted(() => {
  updateSvgHeight()
  window.addEventListener('resize', updateSvgHeight)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateSvgHeight)
})

const eventsDateList = computed(() => {
  return events.value.map((event) => {
    return {
      earliestPadding: fuzzyDateOptionsToDate(event.date.getEarliestPaddingOptions()).valueOf(),
      latestPadding: fuzzyDateOptionsToDate(event.date.getLatestPaddingOptions()).valueOf(),
    }
  })
})

const eventDateRange = computed(() => {
  if (eventsDateList.value.length === 0) return [0, 0]
  return [
    eventsDateList.value[0]?.earliestPadding,
    eventsDateList.value[eventsDateList.value.length - 1]?.latestPadding,
  ]
})

// 将时间戳映射到SVG坐标系中的位置
const mapDateToPosition = (timestamp: number) => {
  const [minDate, maxDate] = eventDateRange.value
  if (!minDate || !maxDate || minDate === maxDate) return 0

  // 获取SVG实际高度
  if (svgHeight.value === 0) return 0

  const ratio = (timestamp - minDate) / (maxDate - minDate)
  return ratio * svgHeight.value // 映射到实际SVG高度
}

const hoverEventStore = useHoverEventStore()

const { hoveringEvent } = storeToRefs(hoverEventStore)

const hoveringEventEarliestPadding = computed(() => {
  return !hoveringEvent.value
    ? null
    : fuzzyDateOptionsToDate(hoveringEvent.value?.date.getEarliestPaddingOptions()).valueOf()
})

const themeVars = useThemeVars()
const { t } = useI18n()
</script>

<style scoped>
.container {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.content {
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.event-list {
  width: 350px;
  height: 100%;
  margin: 0;
  display: flex;
  flex-direction: column;
  border-width: 0;
  border-style: solid;
}

.event-list-content {
  flex: 1;
  overflow: hidden;
  padding: 16px;
}

.event-list-body {
  flex: 1;
  display: flex;
  align-items: stretch;
  overflow: hidden;
}

.timeline-svg {
  flex-shrink: 0;
  background: transparent;
}

.events-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
