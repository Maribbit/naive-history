<template>
  <n-tag :color="tagColorObject(tag)" size="small" :bordered="selected">
    <template #icon>
      <n-icon>
        <component :is="getTagIcon(type)" />
      </n-icon>
    </template>
    {{ getLocalizedText(tag.name) }}
  </n-tag>
</template>

<script setup lang="ts">
import { NTag, NIcon } from 'naive-ui'
import type { TagType } from '@/stores/tagStore'
import type { RuntimeTagUnion } from '@/types/runtime'
import { generateTagColorObject } from '@/utils/color'
import { getLocalizedText } from '@/utils/localization'
import { Location20Regular, Person20Regular, Tag20Regular } from '@vicons/fluent'

interface Props {
  tag: RuntimeTagUnion
  type: TagType | null
  selected?: boolean
}

defineProps<Props>()

// 标签颜色
const tagColorObject = (tag: { color: string }) => {
  return generateTagColorObject(tag.color)
}

// 获取标签图标
const getTagIcon = (type: TagType | null) => {
  if (type === 'participant') return Person20Regular
  if (type === 'location') return Location20Regular
  return Tag20Regular
}
</script>
