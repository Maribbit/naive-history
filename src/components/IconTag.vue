<template>
  <n-tag :color="tagColorObject" size="small" :bordered="false" class="icon-tag">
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

<script setup lang="ts">
import { NTag, NIcon } from 'naive-ui'
import type { RuntimeTagUnion } from '@/types/runtime'
import { generateTagColorObject } from '@/utils/color'
import { getLocalizedText } from '@/utils/localization'
import { Person20Regular, Tag20Regular, Dismiss12Regular } from '@vicons/fluent'
import { computed } from 'vue'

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
</script>

<style>
.close-tag-icon {
  cursor: pointer;
}

.icon-tag .close-tag-icon {
  display: none;
}

.icon-tag:hover .close-tag-icon {
  display: inline-block;
}
</style>
