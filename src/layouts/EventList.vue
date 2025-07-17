<template>
  <div
    class="event-list"
    :style="{
      borderColor: themeVars.borderColor,
      backgroundColor: themeVars.cardColor,
      borderLeftWidth: '1px',
      borderRightWidth: '1px',
    }"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <div
      :style="{
        borderColor: themeVars.borderColor,
        backgroundColor: themeVars.cardColor,
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
        padding: '1px 0',
        textAlign: 'center',
      }"
    >
      <div class="title-row">
        <n-button text @click="moveRailBackward">
          <n-icon><chevronLeft20-regular /></n-icon>
        </n-button>
        <n-button text @click="addRailBefore">
          <n-icon><add20-regular /></n-icon>
        </n-button>
        <n-button text @click="removeRail" v-if="railEditing">
          <n-icon><subtract20-regular /></n-icon>
        </n-button>
        <n-h4 @click="toggleEditRail" style="cursor: pointer; flex-grow: 1">{{ title }}</n-h4>
        <n-button text @click="removeRail" v-if="railEditing">
          <n-icon><subtract20-regular /></n-icon>
        </n-button>
        <n-button text @click="addRailAfter">
          <n-icon><add20-regular /></n-icon>
        </n-button>
        <n-button text @click="moveRailForward">
          <n-icon><chevronRight20-regular /></n-icon>
        </n-button>
      </div>
      <div class="tag-pool" v-if="railEditing" @dragover.prevent @drop="onTagDroppedHeader">
        <span v-if="!railTags.length">({{ t('rail.drag_tags_here_to_filter_events') }})</span>
        <icon-tag
          v-for="tag in railTags"
          :key="tag.id"
          :tag="tag"
          :type="tag.type"
          @close="deleteRailTag(tag.id)"
        />
      </div>
    </div>
    <div class="event-list-body">
      <svg
        ref="timelineSvg"
        class="timeline-svg"
        :width="10"
        style="height: 100%"
        preserveAspectRatio="none"
      >
        <!-- 可见事件的背景区域 -->
        <rect
          v-for="(range, index) in visibleEventRanges"
          :key="`bg-${index}`"
          :x="0"
          :y="range.y"
          :width="5"
          :height="range.height"
          :fill="themeVars.primaryColorSuppl"
          opacity="0.3"
        />

        <template v-for="(dateInfo, index) in eventsDateList" :key="index">
          <!-- 最早时间刻度 -->
          <line
            :x1="0"
            :x2="4"
            :y1="mapDateToPosition(dateInfo.earliestPadding)"
            :y2="mapDateToPosition(dateInfo.earliestPadding)"
            :stroke="themeVars.textColor3"
            stroke-width="1"
          />
          <!-- 最晚时间刻度 -->
          <line
            :x1="0"
            :x2="4"
            :y1="mapDateToPosition(dateInfo.latestPadding)"
            :y2="mapDateToPosition(dateInfo.latestPadding)"
            :stroke="themeVars.textColor3"
            stroke-width="1"
          />
        </template>
        <!-- 悬停事件指示器 -->
        <polygon
          v-if="hoveringEventEarliestPadding !== null"
          :points="`4,${mapDateToPosition(hoveringEventEarliestPadding)} 10,${mapDateToPosition(hoveringEventEarliestPadding) - 3} 10,${mapDateToPosition(hoveringEventEarliestPadding) + 3}`"
          :fill="themeVars.primaryColor"
          :stroke="themeVars.primaryColor"
          stroke-width="0.5"
        />
      </svg>
      <n-scrollbar>
        <div class="event-list-content">
          <n-spin :show="loading">
            <div class="events-container">
              <event-rail-card
                v-for="(event, index) in events"
                :key="event.id"
                :event="event"
                :ref="(el) => registerEventCard(el, index)"
              />
            </div>
            <n-empty v-if="events.length === 0 && !loading" :description="t('panel.no_events')" />
            <n-result v-if="error" status="error" :description="error.message" />
          </n-spin>
        </div>
      </n-scrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
import { NScrollbar, NH4, NSpin, NEmpty, NResult, NIcon, NButton } from 'naive-ui'
import { useThemeVars } from 'naive-ui'
import EventRailCard from '@/components/EventRailCard.vue'
import { useHoverEventStore } from '@/stores/hoverEventStore'
import { storeToRefs } from 'pinia'
import { computed, ref, onMounted } from 'vue'
import { fuzzyDateOptionsToDate } from '@/utils/date-util'
import { useElementHeight } from '@/composables/useElementSize'
import { useIntersectionObserver } from '@/composables/useIntersectionObserver'
import type { RuntimeEvent, RuntimeTagUnion } from '@/types/runtime'
import { useI18n } from 'vue-i18n'
import IconTag from '@/components/IconTag.vue'
import { useRailStore } from '@/stores/railStore'
import { useDragTagStore } from '@/stores/dragTagStore'
import { useGlobalTimelineStore } from '@/stores/globalTimelineStore'
import {
  Add20Regular,
  Subtract20Regular,
  ChevronRight20Regular,
  ChevronLeft20Regular,
} from '@vicons/fluent'

const { t } = useI18n()

interface Props {
  events: RuntimeEvent[]
  title?: string
  loading?: boolean
  error?: Error | null
  railId: string
  railTags: RuntimeTagUnion[]
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  loading: false,
  error: null,
  emptyDescription: '',
  errorTitle: '',
})

// SVG模板引用
const timelineSvg = ref<SVGElement>()

const svgHeight = useElementHeight(timelineSvg)

// 全局时间轴store
const globalTimelineStore = useGlobalTimelineStore()

// 悬浮处理方法
const handleMouseEnter = () => {
  globalTimelineStore.setHoveredRail(props.railId)
}

const handleMouseLeave = () => {
  globalTimelineStore.setHoveredRail(null)
}

const eventsDateList = computed(() => {
  return props.events.map((event) => {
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

// 计算可见事件的背景区域
const { visibleIndices, observe, refreshObserver } = useIntersectionObserver({
  root: null, // 使用视口作为根
  threshold: [0, 0.1], // 检测元素进入和离开视口
  rootMargin: '0px',
})

// 存储待观察的元素队列
const pendingElements = ref<Array<{ element: Element; index: number }>>([])

const registerEventCard = (el: Element | { $el: Element } | null, index: number) => {
  if (el) {
    // 处理Vue组件实例或DOM元素
    const element = '$el' in el ? el.$el : el
    if (element instanceof Element) {
      // 尝试立即观察，如果观察器还未准备好，则加入队列（这可能发生在新添加列表的时候）
      if (!observe(element, index)) {
        pendingElements.value.push({ element, index })
      }
    }
  }
}

// 在组件挂载后处理待观察的元素
onMounted(() => {
  // 处理所有待观察的元素
  pendingElements.value.forEach(({ element, index }) => {
    observe(element, index)
  })
  pendingElements.value = []
})
const visibleEventRanges = computed(() => {
  if (visibleIndices.value.size === 0 || eventsDateList.value.length === 0) {
    return []
  }

  // 获取最小和最大的可见索引
  const visibleArray = Array.from(visibleIndices.value)
  const minIndex = Math.min(...visibleArray)
  const maxIndex = Math.max(...visibleArray)

  // 计算背景区域的起始和结束位置
  const startEvent = eventsDateList.value[minIndex]
  const endEvent = eventsDateList.value[maxIndex]

  const startY = mapDateToPosition(startEvent.earliestPadding)
  const endY = mapDateToPosition(endEvent.latestPadding)

  return [
    {
      y: Math.min(startY, endY),
      height: Math.abs(endY - startY) + 2, // 添加一点padding
    },
  ]
})

const hoverEventStore = useHoverEventStore()

const { hoveringEvent } = storeToRefs(hoverEventStore)

const hoveringEventEarliestPadding = computed(() => {
  return !hoveringEvent.value
    ? null
    : fuzzyDateOptionsToDate(hoveringEvent.value?.date.getEarliestPaddingOptions()).valueOf()
})

const themeVars = useThemeVars()

const railEditing = ref(false)

const addRailBefore = () => {
  const railStore = useRailStore()
  railStore.addRailBefore(props.railId, {
    tags: [],
    tagsRelation: 'disjunctive',
  })
}

const addRailAfter = () => {
  const railStore = useRailStore()
  railStore.addRailAfter(props.railId, {
    tags: [],
    tagsRelation: 'disjunctive',
  })
}

const moveRailForward = () => {
  const railStore = useRailStore()
  railStore.moveRailForward(props.railId)
}

const moveRailBackward = () => {
  const railStore = useRailStore()
  railStore.moveRailBackward(props.railId)
}

const removeRail = () => {
  const railStore = useRailStore()
  railStore.removeRail(props.railId)
}

const toggleEditRail = () => {
  railEditing.value = !railEditing.value
}

const deleteRailTag = (tagId: string) => {
  const railStore = useRailStore()
  railStore.updateRail(props.railId, {
    tags: props.railTags.filter((tag) => tag.id !== tagId),
  })
  refreshObserver()
}

const onTagDroppedHeader = (event: DragEvent) => {
  event.preventDefault()
  const dragTagStore = useDragTagStore()
  const draggingTag = dragTagStore.draggingTag
  if (!draggingTag) return
  const railStore = useRailStore()
  railStore.updateRail(props.railId, {
    tags: [...props.railTags, draggingTag],
  })
  refreshObserver()
}
</script>

<style scoped>
.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.event-list {
  width: 300px;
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
  padding: 16px 16px 16px 6px;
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

.tag-pool {
  min-height: 50px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px;
  justify-content: center;
}
</style>
