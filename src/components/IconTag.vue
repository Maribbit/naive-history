<template>
  <n-popover trigger="click" to="#app" :max-width="300">
    <template #trigger>
      <n-tag
        :color="tagColorObject"
        size="small"
        :bordered="false"
        class="icon-tag"
        draggable="true"
        @dragstart="onDragStart($event, tag)"
        @dragend="onDragEnd"
      >
        <template #icon>
          <n-icon>
            <component :is="getTagIcon(type)" />
          </n-icon>
        </template>
        {{ getLocalizedText(tag.name) }}
        <n-icon v-if="onClose !== undefined" @click="handleClose" size="10" class="close-tag-icon"
          ><Dismiss12Regular
        /></n-icon>
      </n-tag>
    </template>
    {{ getLocalizedText(tag.description) }}
    <n-button quaternary size="tiny" class="filter-button" @click="drawerStore.openTagDrawer(tag)">
      <template #icon>
        <n-icon :component="Edit20Regular" />
      </template>
    </n-button>
  </n-popover>
</template>

<script setup lang="ts">
import { NTag, NIcon, NPopover, NButton } from 'naive-ui'
import type { RuntimeTagUnion } from '@/types/runtime'
import { generateTagColorObject } from '@/utils/color'
import { getLocalizedText } from '@/utils/localization'
import { Person20Regular, Tag20Regular, Dismiss12Regular, Edit20Regular } from '@vicons/fluent'
import { computed } from 'vue'
import { useDragTagStore } from '@/stores/dragTagStore'
import { useDrawerStore } from '@/stores/drawerStore'

interface Props {
  tag: RuntimeTagUnion
  type: 'person' | 'tag' | null
  onClose?: () => void
}

const props = defineProps<Props>()

// 标签颜色
const tagColorObject = computed(() => generateTagColorObject(props.tag.color))

// 获取标签图标
const getTagIcon = (type: 'person' | 'tag' | null) => {
  if (type === 'person') return Person20Regular
  return Tag20Regular
}

const handleClose = () => {
  props.onClose?.()
}

const dragTagStore = useDragTagStore()

// 拖拽相关方法
const onDragStart = (event: DragEvent, tag: RuntimeTagUnion) => {
  if (event.dataTransfer) {
    dragTagStore.startDragging(tag)
    event.dataTransfer.setData('tagId', tag.id)
    event.dataTransfer.setData('tagType', tag.type)
  }
}

const onDragEnd = () => {
  dragTagStore.stopDragging()
}

const drawerStore = useDrawerStore()
</script>

<style>
.icon-tag {
  cursor: pointer;
}

.icon-tag .close-tag-icon {
  display: none;
}

.icon-tag:hover .close-tag-icon {
  display: inline-block;
}
</style>
