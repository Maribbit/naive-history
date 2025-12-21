<template>
  <n-card
    size="small"
    content-style="padding-bottom: 0;"
    :style="shouldApplyStyle ? emphasizedEventStyle : {}"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <template #header>
      <n-h6 @click="toggleExpand">
        {{ event.date.toString() }}
        <n-tag v-if="yearDiffText" size="tiny" :color="yearDiffColor">{{ yearDiffText }}</n-tag>
        <n-button
          v-if="isHovered"
          tertiary
          size="tiny"
          class="synchronize-button"
          @mouseenter="handleSyncMouseEnter"
          @mouseleave="handleSyncMouseLeave"
          @click.stop="handleSyncClick"
        >
          {{ t('event.synchronize') }}
        </n-button>
      </n-h6>
      <n-h5 @click="toggleExpand">{{ getLocalizedText(event.title) }}</n-h5>
    </template>
    <n-p v-if="isExpanded">{{ getLocalizedText(event.description) }}</n-p>
    <template #footer v-if="isExpanded">
      <div class="tags-container">
        <!-- 普通标签 -->
        <div v-if="event.tags.length > 0" class="tag-group">
          <icon-tag v-for="tag in event.tags" :key="tag.id" :tag="tag" />
        </div>
      </div>
      <div class="button-group">
        <n-a
          :href="`https://bing.com/search?q=${encodeURIComponent(getLocalizedText(event.title))}`"
          target="_blank"
          rel="noopener noreferrer"
        >
          <n-icon class="button"><search-20-regular /></n-icon
        ></n-a>
        <n-icon class="button" @click="handleEdit"><edit20-regular /></n-icon>
      </div>
    </template>
  </n-card>
</template>

<script setup lang="ts">
import type { RuntimeEvent } from '@/types/runtime'
import { getLocalizedText } from '@/utils/localization'
import { NCard, NP, NH5, NH6 } from 'naive-ui'
import { ref, computed } from 'vue'
import IconTag from './IconTag.vue'
import { Search20Regular } from '@vicons/fluent'
import { NIcon, useThemeVars, NTag, NButton, NA } from 'naive-ui'
import { Edit20Regular } from '@vicons/fluent'
import { useDrawerStore } from '@/stores/drawerStore'
import { useHoverEventStore } from '@/stores/hoverEventStore'
import { useI18n } from 'vue-i18n'
import { calculateYearOpacity } from '@/utils/color'

const { t } = useI18n()

const {
  event,
  isEmphasized = false,
  isSticky = false,
} = defineProps<{
  event: RuntimeEvent
  isEmphasized?: boolean
  isSticky?: boolean
}>()

const hoverEventStore = useHoverEventStore()

const themeVars = useThemeVars()

const isHovered = ref(false)

const isSyncHovered = ref(false)

const emphasizedEventStyle = computed(() => ({
  position: isSticky ? 'sticky' : 'static',
  top: '0',
  bottom: '0',
  zIndex: 10,
  boxShadow: `0 4px 12px rgba(0, 0, 0, 0.15)`,
  border: `1px solid ${themeVars.value.scrollbarColorHover}`,
  backgroundColor: themeVars.value.cardColor,
}))

// 当卡片被强调或悬浮时应用样式
const shouldApplyStyle = computed(() => isEmphasized || isHovered.value)

const handleMouseEnter = () => {
  isHovered.value = true
  hoverEventStore.startHovering(event)
}

const handleMouseLeave = () => {
  isHovered.value = false
  hoverEventStore.stopHovering()
}

const handleSyncMouseEnter = () => {
  isSyncHovered.value = true
  hoverEventStore.startSyncHovering()
}

const handleSyncMouseLeave = () => {
  isSyncHovered.value = false
  hoverEventStore.stopSyncHovering()
}

const handleSyncClick = () => {
  hoverEventStore.triggerScrollToEvent()
}

const isExpanded = ref(false)

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}

const drawerStore = useDrawerStore()

const handleEdit = () => {
  drawerStore.openEventDrawer(event)
}

const yearDiffNumber = computed(() => {
  if (isHovered.value || !hoverEventStore.hoveringEvent || !hoverEventStore.isSyncHovering) return 0 // No need to calculate if not hovered or emphasized
  const hoveringYear = hoverEventStore.hoveringEvent.date.year
  const eventYear = event.date.year
  return eventYear - hoveringYear
})

const yearDiffText = computed(() => {
  if (isHovered.value || !hoverEventStore.hoveringEvent || !hoverEventStore.isSyncHovering)
    return '' // No need to calculate if not hovered or emphasized
  return `${yearDiffNumber.value < 0 ? yearDiffNumber.value : '+' + yearDiffNumber.value}`
})

const yearDiffColor = computed(() => {
  if (isHovered.value || !hoverEventStore.hoveringEvent || !hoverEventStore.isSyncHovering)
    return {}

  const absYearDiff = Math.abs(yearDiffNumber.value)
  const opacity = calculateYearOpacity(absYearDiff, 250, 0.65)

  // Convert opacity to hex (2 digits)
  const opacityHex = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0')

  return yearDiffNumber.value < 0
    ? { color: `#8B4513${opacityHex}`, textColor: 'white', borderColor: 'transparent' }
    : { color: `#4682B4${opacityHex}`, textColor: 'white', borderColor: 'transparent' }
})
</script>

<style scoped>
.tags-container {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.n-h6,
.n-h5 {
  cursor: pointer;
}
.button-group {
  display: flex;
  justify-content: end;
}
.button {
  cursor: pointer;
}
</style>
