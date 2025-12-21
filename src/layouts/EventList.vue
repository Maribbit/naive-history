<template>
  <div
    class="event-list"
    :class="{ 'rail-dragging': isDragging }"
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
        borderBottomColor:
          railTags.length > 1 && tagsRelation === 'conjunctive'
            ? themeVars.primaryColor
            : themeVars.borderColor,
        textAlign: 'center',
      }"
      class="title-block"
    >
      <div class="title-row">
        <n-icon class="drag-handle" draggable="true" @dragstart="onDragStart" @dragend="onDragEnd">
          <drag-indicator-sharp />
        </n-icon>

        <div
          class="tag-pool"
          @mouseenter="setHoveringTagPool(true)"
          @mouseleave="setHoveringTagPool(false)"
          @dragover.prevent
          @drop="onTagDroppedHeader"
        >
          <span v-if="!railTags.length">({{ t('rail.drag_tags_here_to_filter_events') }})</span>
          <icon-tag
            v-for="tag in railTags"
            :key="tag.id"
            :tag="tag"
            :show-close-icon="hoveringTagPool"
            @close="deleteRailTag(tag.id)"
          />
          <n-switch
            v-if="railTags.length > 1 && hoveringTagPool"
            :rail-style="checkRailStyle"
            :value="tagsRelation === 'conjunctive'"
            :round="false"
            @update:value="updateTagsRelation"
          >
            <template #checked> {{ t('common.AND') }} </template>
            <template #unchecked> {{ t('common.OR') }} </template>
          </n-switch>
        </div>
        <n-button text @click="removeRail">
          <n-icon><close-sharp /></n-icon>
        </n-button>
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
          <!-- 事件时间范围矩形 -->
          <rect
            :x="0"
            :y="mapDateToPosition(dateInfo.earliestPadding)"
            :width="isEventHovering(dateInfo.id) ? 10 : 4"
            :height="
              Math.max(
                1,
                mapDateToPosition(dateInfo.latestPadding) -
                  mapDateToPosition(dateInfo.earliestPadding),
              )
            "
            :fill="themeVars.primaryColor"
          />
        </template>
      </svg>
      <n-scrollbar style="height: 100%">
        <div class="event-list-content">
          <n-spin :show="loading">
            <div class="events-container">
              <event-rail-card
                v-for="(event, index) in events"
                :key="event.id"
                :event="event"
                :is-emphasized="index === emphasizedEventIndex"
                :is-sticky="!isScrolling && index === emphasizedEventIndex"
                :ref="(el) => registerEventCard(el, index)"
              />
            </div>
            <n-empty v-if="events.length === 0 && !loading" :description="t('panel.no_events')" />
            <n-result v-if="error" status="error" :description="error.message" />
          </n-spin>
        </div>
      </n-scrollbar>
    </div>
    <div class="bottom-row">
      <n-tooltip placement="top">
        <template #trigger>
          <n-button quaternary circle size="tiny" @click="showQuizModal = true">
            <n-icon><game-controller-sharp /></n-icon>
          </n-button>
        </template>
        {{ t('quiz.openButton') }}
      </n-tooltip>
      <n-tag
        v-if="quizStatusLabel"
        :type="isAwaitingAdvance ? 'success' : hasTimedOut ? 'error' : 'info'"
        size="small"
      >
        {{ quizStatusLabel }}
      </n-tag>
    </div>
    <event-quiz-modal v-model:show="showQuizModal" :rail-id="props.railId" :events="props.events" />
    <div
      :style="{
        borderColor: themeVars.borderColor,
        backgroundColor: themeVars.cardColor,
      }"
      class="footer-block"
    >
      <div class="footer-row">
        <n-button text @click="onExportEvents">
          <n-icon>
            <arrow-download20-regular />
          </n-icon>
        </n-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  NScrollbar,
  NSpin,
  NEmpty,
  NResult,
  NIcon,
  NButton,
  NSwitch,
  NTooltip,
  NTag,
} from 'naive-ui'
import { useThemeVars } from 'naive-ui'
import EventRailCard from '@/components/EventRailCard.vue'
import EventQuizModal from '@/components/EventQuizModal.vue'
import { useHoverEventStore } from '@/stores/hoverEventStore'
import { storeToRefs } from 'pinia'
import { computed, ref, onMounted, watch, nextTick } from 'vue'
import { fuzzyDateOptionsToDate } from '@/utils/date-util'
import { useElementHeight } from '@/composables/useElementSize'
import { useIntersectionObserver } from '@/composables/useIntersectionObserver'
import type { RuntimeEvent, RuntimeTagUnion } from '@/types/runtime'
import { useI18n } from 'vue-i18n'
import IconTag from '@/components/IconTag.vue'
import { useRailStore } from '@/stores/railStore'
import { useDragTagStore } from '@/stores/dragTagStore'
import { useGlobalTimelineStore } from '@/stores/globalTimelineStore'
import { CloseSharp, DragIndicatorSharp } from '@vicons/material'
import { GameControllerSharp } from '@vicons/ionicons5'
import { hasTagById } from '@/utils/tag-util'
import { useQuizStore } from '@/stores/quizStore'
import { ArrowDownload20Regular } from '@vicons/fluent'
import { getLocalizedText } from '@/utils/localization'
import type { MonolingualEvent, MonolingualTag } from '@/types/monolingual'

const { t } = useI18n()

interface Props {
  events: RuntimeEvent[]
  loading?: boolean
  error?: Error | null
  railId: string
  railTags: RuntimeTagUnion[]
  tagsRelation?: 'disjunctive' | 'conjunctive'
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  error: null,
  emptyDescription: '',
  errorTitle: '',
  tagsRelation: 'conjunctive',
})

const showQuizModal = ref(false)

const quizStore = useQuizStore()

// SVG模板引用
const timelineSvg = ref<SVGElement>()

const svgHeight = useElementHeight(timelineSvg)

// 全局时间轴store
const globalTimelineStore = useGlobalTimelineStore()

const isHoveringRail = ref(false)

// 悬浮处理方法
const handleMouseEnter = () => {
  globalTimelineStore.setHoveredRail(props.railId)
  isHoveringRail.value = true
}

const handleMouseLeave = () => {
  globalTimelineStore.setHoveredRail(null)
  isHoveringRail.value = false
}

const eventsDateList = computed(() => {
  return props.events.map((event) => {
    return {
      id: event.id,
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

// 用于控制 visibleEventRanges 更新时序的响应式标志
const observerReady = ref(true)

watch(props.events, async () => {
  // 标记观察器正在刷新，暂停 visibleEventRanges 的计算
  observerReady.value = false

  // 刷新观察器
  refreshObserver()

  // 等待下一个 tick 确保所有更新完成
  await nextTick()

  // 标记观察器已准备好，允许 visibleEventRanges 重新计算
  observerReady.value = true
})

// 存储待观察的元素队列
const pendingElements = ref<Array<{ element: Element; index: number }>>([])

// 存储事件卡片的引用，用于滚动
const eventCardElements = ref<Map<number, Element>>(new Map())

const registerEventCard = (el: Element | { $el: Element } | null, index: number) => {
  if (el) {
    // 处理Vue组件实例或DOM元素
    const element = '$el' in el ? el.$el : el
    if (element instanceof Element) {
      // 存储元素引用用于滚动
      eventCardElements.value.set(index, element)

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

// 可见事件范围的响应式状态
const visibleEventRanges = ref<Array<{ y: number; height: number }>>([])

// 计算可见事件范围的函数
const calculateVisibleEventRanges = () => {
  // 只有在观察器准备好时才计算可见事件范围
  if (
    !observerReady.value ||
    visibleIndices.value.size === 0 ||
    eventsDateList.value.length === 0
  ) {
    visibleEventRanges.value = []
    return
  }

  // 获取最小和最大的可见索引
  const visibleArray = Array.from(visibleIndices.value)
  const minIndex = Math.min(...visibleArray)
  const maxIndex = Math.max(...visibleArray)

  // 计算背景区域的起始和结束位置
  const startEvent = eventsDateList.value[minIndex]
  const endEvent = eventsDateList.value[maxIndex]

  if (!startEvent || !endEvent) {
    visibleEventRanges.value = []
    return
  }

  const startY = mapDateToPosition(startEvent.earliestPadding)
  const endY = mapDateToPosition(endEvent.latestPadding)

  visibleEventRanges.value = [
    {
      y: Math.min(startY, endY),
      height: Math.abs(endY - startY) + 2, // 添加一点padding
    },
  ]
}

// 监听影响 visibleEventRanges 的所有依赖
watch(
  [observerReady, visibleIndices, eventsDateList, svgHeight],
  () => {
    calculateVisibleEventRanges()
  },
  { immediate: true, deep: true },
)

const hoverEventStore = useHoverEventStore()

const { hoveringEvent, isSyncHovering, shouldScrollToEvent, isScrolling } =
  storeToRefs(hoverEventStore)

// 检查是否是当前悬浮的事件
const isEventHovering = (eventId: string) => {
  return hoveringEvent.value?.id === eventId
}

// 找到hoveringEvent应该插入的位置，并标记最接近的事件为emphasized
const emphasizedEventIndex = computed(() => {
  if (
    isHoveringRail.value ||
    !hoveringEvent.value ||
    !isSyncHovering.value ||
    props.events.length === 0
  ) {
    return -1
  }

  const hoveringTimestamp = fuzzyDateOptionsToDate(
    hoveringEvent.value.date.getEarliestPaddingOptions(),
  ).valueOf()

  // 二分查找插入位置 - 找到第一个时间戳 >= hoveringTimestamp 的位置
  let left = 0
  let right = props.events.length

  while (left < right) {
    const mid = Math.floor((left + right) / 2)
    const midTimestamp = fuzzyDateOptionsToDate(
      props.events[mid].date.getEarliestPaddingOptions(),
    ).valueOf()

    if (midTimestamp < hoveringTimestamp) {
      left = mid + 1
    } else {
      right = mid
    }
  }

  // left 现在是 hoveringEvent 应该插入的位置
  const insertPosition = left

  // 比较前一个和后一个事件，选择距离更近的一个
  let closestIndex = -1

  if (insertPosition === 0) {
    // 插入到最开头，选择第一个事件（如果存在）
    if (props.events.length > 0) {
      closestIndex = 0
    }
  } else if (insertPosition === props.events.length) {
    // 插入到最末尾，选择最后一个事件
    closestIndex = props.events.length - 1
  } else {
    // 比较前一个和后一个事件的距离
    const prevEventTimestamp = fuzzyDateOptionsToDate(
      props.events[insertPosition - 1].date.getEarliestPaddingOptions(),
    ).valueOf()
    const nextEventTimestamp = fuzzyDateOptionsToDate(
      props.events[insertPosition].date.getEarliestPaddingOptions(),
    ).valueOf()

    const prevDistance = Math.abs(hoveringTimestamp - prevEventTimestamp)
    const nextDistance = Math.abs(hoveringTimestamp - nextEventTimestamp)

    // 选择距离更近的事件
    closestIndex = prevDistance <= nextDistance ? insertPosition - 1 : insertPosition
  }

  return closestIndex
})

// 滚动到强调的事件
const scrollToEmphasizedEvent = async () => {
  if (emphasizedEventIndex.value >= 0) {
    const targetElement = eventCardElements.value.get(emphasizedEventIndex.value)
    if (targetElement) {
      // 设置滚动状态，禁用 sticky
      hoverEventStore.setScrolling(true)

      // 等待一帧确保样式更新
      await nextTick()

      // 滚动到元素
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })

      // 滚动完成后恢复 sticky 状态
      setTimeout(() => {
        hoverEventStore.setScrolling(false)
      }, 500) // 给滚动动画足够的时间
    }
  }
}

// 监听滚动触发信号
watch(shouldScrollToEvent, async (newValue) => {
  if (newValue) {
    await scrollToEmphasizedEvent()
    hoverEventStore.resetScrollToEvent()
  }
})

const themeVars = useThemeVars()

const hoveringTagPool = ref(false)

const setHoveringTagPool = (value: boolean) => {
  hoveringTagPool.value = value
}

const removeRail = () => {
  const railStore = useRailStore()
  railStore.removeRail(props.railId)
}

const deleteRailTag = (tagId: string) => {
  const railStore = useRailStore()
  railStore.updateRail(props.railId, {
    tags: props.railTags.filter((tag) => tag.id !== tagId),
  })
}

const updateTagsRelation = (checked: boolean) => {
  const railStore = useRailStore()
  railStore.updateRail(props.railId, {
    tagsRelation: checked ? 'conjunctive' : 'disjunctive',
  })
}

const checkRailStyle = ({ checked }: { checked: boolean }) => {
  if (checked) {
    return {
      background: '#d03050',
      fontSize: '14px',
    }
  } else {
    return {
      background: '#2080f0',
      fontSize: '14px',
    }
  }
}

const dragTagStore = useDragTagStore()

const onTagDroppedHeader = (event: DragEvent) => {
  event.preventDefault()

  const dragData = dragTagStore.getDragData(event.dataTransfer!)
  if (!dragData) return

  // Handle tag drops
  if (dragData.type === 'tag') {
    if (!hasTagById(props.railTags, dragData.tag)) {
      const railStore = useRailStore()
      railStore.updateRail(props.railId, {
        tags: [...props.railTags, dragData.tag],
      })
    }
  }
}

const isDragging = ref(false)

const onDragStart = (event: DragEvent) => {
  isDragging.value = true

  // Set the drag data using utility method
  if (event.dataTransfer) {
    dragTagStore.setDragData(event.dataTransfer, {
      type: 'rail',
      railId: props.railId,
      railTags: props.railTags,
      tagsRelation: props.tagsRelation,
    })
  }

  // Add visual feedback
  const target = event.currentTarget as HTMLElement
  target?.classList.add('dragging')
}

const onDragEnd = (event: DragEvent) => {
  isDragging.value = false
  dragTagStore.stopDragging()

  // Remove visual feedback
  const target = event.currentTarget as HTMLElement
  target?.classList.remove('dragging')
}

const quizSession = computed(() => quizStore.getSessionByRail(props.railId))

const quizTimeRemaining = computed(() => quizStore.getTimeRemainingForRail(props.railId))

const currentQuizRound = computed(() => {
  const session = quizSession.value
  if (!session || session.rounds.length === 0) return null
  return session.rounds[session.currentRoundIndex] ?? null
})

const formattedQuizTime = computed(() => {
  const value = quizTimeRemaining.value
  if (value == null || value <= 0) return null
  const seconds = Math.max(0, Math.floor(value / 1000))
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `${minutes}:${remainder.toString().padStart(2, '0')}`
})

const isSessionActive = computed(() => quizSession.value?.phase === 'playing')

const hasTimedOut = computed(() => {
  return (
    !quizTimeRemaining.value || (quizTimeRemaining.value != null && quizTimeRemaining.value <= 0)
  )
})

const isAwaitingAdvance = computed(() => currentQuizRound.value?.status === 'passed')

const quizStatusLabel = computed(() => {
  if (!isSessionActive.value) return null
  if (isAwaitingAdvance.value) {
    return t('quiz.inProgressAwaiting')
  }
  if (formattedQuizTime.value) {
    return t('quiz.inProgressStatus', { time: formattedQuizTime.value })
  }
  if (hasTimedOut.value) {
    return t('quiz.inProgressTimeout')
  }
  return t('quiz.inProgressStatus', { time: '0:00' })
})
// 导出当前rail的事件数据为monolingual格式
const onExportEvents = () => {
  // 转换事件为monolingual格式
  const monolingualEvents: MonolingualEvent[] = props.events.map((event) => ({
    date: event.date.toString(), // 使用FuzzyDate.toString()方法
    title: getLocalizedText(event.title, ''),
    description: getLocalizedText(event.description, ''),
    tags: event.tags.map((tag) => getLocalizedText(tag.name, '') as MonolingualTag),
  }))

  // 创建导出数据
  const exportData = {
    events: monolingualEvents,
    railTags: props.railTags.map((tag) => getLocalizedText(tag.name, '') as MonolingualTag),
    tagsRelation: props.tagsRelation,
    exportedAt: new Date().toISOString(),
  }

  // 创建文件名（包含当前日期和时间）
  const now = new Date()
  const timestamp = now.toISOString().slice(0, 19).replace(/[:.]/g, '-')
  const fileName = `rail-${timestamp}.json`

  // 导出为JSON文件
  const jsonString = JSON.stringify(exportData, null, 2)
  const blob = new Blob([jsonString], { type: 'application/json' })
  const downloadLink = document.createElement('a')
  downloadLink.href = URL.createObjectURL(blob)
  downloadLink.download = fileName

  // 模拟点击下载
  document.body.appendChild(downloadLink)
  downloadLink.click()

  // 清理
  document.body.removeChild(downloadLink)
  URL.revokeObjectURL(downloadLink.href)
}
</script>

<style scoped>
.title-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 4px;
  box-shadow: 0 10px 10px rgba(110, 110, 110, 0.2);
  z-index: 10;
}

.title-row {
  display: flex;
  align-items: center;
}

.bottom-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 4px;
  box-shadow: 0px -10px 10px rgba(110, 110, 110, 0.2);
  z-index: 10;
}

.footer-block {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px;
  box-shadow: 0px -10px 10px rgba(110, 110, 110, 0.2);
  z-index: 10;
}

.footer-row {
  padding: 4px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.event-list {
  width: 300px;
  height: 100%;
  margin: 0;
  display: flex;
  flex-direction: column;
  border-width: 0;
  border-style: solid;
  box-shadow: 0 10px 10px rgba(110, 110, 110, 0.2);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.event-list.rail-dragging {
  opacity: 0.8;
  transform: rotate(1deg);
}

.event-list-content {
  flex: 1;
  padding: 16px 16px 16px 6px;
}

.event-list-body {
  flex: 1;
  display: flex;
  align-items: stretch;
  height: 0; /* 让flex子元素撑满父元素 */
}

.timeline-svg {
  flex-shrink: 0;
  background: transparent;
}

.events-container {
  display: flex;
  flex-direction: column;
}

.tag-pool {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.drag-handle {
  cursor: grab;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.drag-handle:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.drag-handle:active {
  cursor: grabbing;
}

.drag-handle.dragging {
  opacity: 0.5;
  cursor: grabbing;
}
</style>
