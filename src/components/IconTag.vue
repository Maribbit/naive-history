<template>
  <n-popover trigger="click" to="#app" :max-width="300">
    <template #trigger>
      <n-tag
        :color="tagColorObject"
        size="small"
        round
        :bordered="false"
        class="icon-tag"
        draggable="true"
        @dragstart="onDragStart($event, tag)"
        @dragend="onDragEnd"
      >
        {{ getLocalizedText(tag.name) }}
        <n-icon v-if="showCloseIcon" @click="handleClose" size="10" class="close-tag-icon"
          ><Dismiss12Regular
        /></n-icon>
      </n-tag>
    </template>
    {{ getLocalizedText(tag.description) }}
  </n-popover>
</template>

<script setup lang="ts">
import { NTag, NIcon, NPopover } from 'naive-ui'
import type { RuntimeTagUnion } from '@/types/runtime'
import { generateTagColorObject } from '@/utils/color'
import { getLocalizedText } from '@/utils/localization'
import { Dismiss12Regular } from '@vicons/fluent'
import { computed } from 'vue'
import { useDragTagStore } from '@/stores/dragTagStore'

interface Props {
  tag: RuntimeTagUnion
  showCloseIcon?: boolean
  onClose?: () => void
}

const props = defineProps<Props>()

// 标签颜色
const tagColorObject = computed(() => generateTagColorObject(props.tag.color))

const handleClose = () => {
  props.onClose?.()
}

const dragTagStore = useDragTagStore()

// 拖拽相关方法
const onDragStart = (event: DragEvent, tag: RuntimeTagUnion) => {
  if (event.dataTransfer) {
    dragTagStore.setDragData(event.dataTransfer, {
      type: 'tag',
      tag: tag,
    })
  }
}

const onDragEnd = () => {
  dragTagStore.stopDragging()
}
</script>

<style>
.icon-tag {
  cursor: pointer;
}
</style>
