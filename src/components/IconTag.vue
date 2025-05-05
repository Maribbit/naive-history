<template>
  <n-tag :color="tagColorObject" size="small" :bordered="false">
    <template #icon>
      <n-icon>
        <component :is="getTagIcon(type)" />
      </n-icon>
    </template>
    {{ getLocalizedText(tag.name) }}
    <n-icon-wrapper
      :size="12"
      v-if="selected"
      :style="{
        position: 'absolute',
        transform: 'translate(0, 60%)',
        border: `1px solid ${tagColorObject.color}`,
        backgroundColor: tagColorObject.color,
      }"
      :color="themeVars.cardColor"
    >
      <n-icon :color="tagColorObject.textColor"><Checkmark12Filled /></n-icon>
    </n-icon-wrapper>
    <n-icon-wrapper
      :size="12"
      v-if="onClose !== undefined"
      :style="{
        position: 'absolute',
        transform: 'translate(0, -60%)',
        border: `1px solid ${tagColorObject.color}`,
        cursor: 'pointer',
        backgroundColor: tagColorObject.color,
      }"
      :color="themeVars.cardColor"
    >
      <n-icon :color="tagColorObject.textColor" @click="handleClose"><Dismiss12Regular /></n-icon>
    </n-icon-wrapper>
  </n-tag>
</template>

<script setup lang="ts">
import { NTag, NIcon, NIconWrapper } from 'naive-ui'
import type { TagType } from '@/stores/tagStore'
import type { RuntimeTagUnion } from '@/types/runtime'
import { generateTagColorObject } from '@/utils/color'
import { getLocalizedText } from '@/utils/localization'
import {
  Location20Regular,
  Person20Regular,
  Tag20Regular,
  Checkmark12Filled,
  Dismiss12Regular,
} from '@vicons/fluent'
import { useThemeVars } from 'naive-ui'
import { computed } from 'vue'
const themeVars = useThemeVars()

interface Props {
  tag: RuntimeTagUnion
  type: TagType | null
  onClose?: () => void
  selected?: boolean
}

const props = defineProps<Props>()

// 标签颜色
const tagColorObject = computed(() => generateTagColorObject(props.tag.color))

// 获取标签图标
const getTagIcon = (type: TagType | null) => {
  if (type === 'person') return Person20Regular
  if (type === 'location') return Location20Regular
  return Tag20Regular
}

const handleClose = () => {
  props.onClose?.()
}
</script>
