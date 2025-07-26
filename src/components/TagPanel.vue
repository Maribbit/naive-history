<template>
  <div class="tag-panel">
    <div class="content-container">
      <n-scrollbar class="tag-scrollbar">
        <div class="tag-list">
          <n-empty v-if="!hasAnyTags" :description="t('tag.no_tags')" />
          <div v-else class="tag-grid">
            <icon-tag
              v-for="tag in sortedTags"
              :key="tag.id"
              :tag="tag"
              class="tag-item"
              :type="tag.type"
            />
          </div>
        </div>
      </n-scrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTagStore } from '@/stores/tagStore'
import { useEventStore } from '@/stores/eventStore'
import { NEmpty, NScrollbar } from 'naive-ui'
import IconTag from './IconTag.vue'
import { useI18n } from 'vue-i18n'

const tagStore = useTagStore()
const eventStore = useEventStore()
const { t } = useI18n()

// 加载所有数据
eventStore.loadEvents()

// 按颜色排序标签
const sortedTags = computed(() => {
  const tags = tagStore.allTags
  return [...tags].sort((a, b) => {
    // 十六进制颜色值转换为HSL值的色相进行排序
    const colorA = a.color.replace('#', '')
    const colorB = b.color.replace('#', '')
    return colorA.localeCompare(colorB)
  })
})

// 是否有任何标签
const hasAnyTags = computed(() => {
  return tagStore.allTags.length > 0
})
</script>

<style scoped>
.tag-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.content-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.tag-scrollbar {
  flex: 1;
  overflow: auto;
}

.tag-list {
  height: 100%;
}

.tag-grid {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
}
</style>
