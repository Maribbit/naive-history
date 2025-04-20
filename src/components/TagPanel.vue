<template>
  <div class="tag-panel">
    <div class="search-container">
      <n-input
        v-model:value="searchText"
        :placeholder="t('tag.search_placeholder')"
        clearable
        class="search-input"
      >
        <template #prefix>
          <n-icon :component="Search20Regular" />
        </template>
      </n-input>
    </div>
    <n-scrollbar class="tag-scrollbar">
      <div class="tag-list">
        <n-empty v-if="!hasAnyTags" :description="t('tag.no_tags')" />
        <div v-else class="tag-grid">
          <n-tag
            v-for="tag in sortedTags"
            :key="tag.id"
            :color="tagColorObject(tag)"
            class="tag-item"
            size="small"
          >
            <template #icon>
              <n-icon>
                <component :is="getTagIcon(tag.type)" />
              </n-icon>
            </template>
            {{ getLocalizedText(tag.name) }}
          </n-tag>
        </div>
      </div>
    </n-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTagStore, type TagType } from '@/stores/tagStore'
import { useEventStore } from '@/stores/eventStore'
import { getLocalizedText } from '@/utils/localization'
import { generateTagColorObject } from '@/utils/color'
import { NTag, NEmpty, NScrollbar, NInput, NIcon } from 'naive-ui'
import { Person20Regular, Location20Regular, Tag20Regular, Search20Regular } from '@vicons/fluent'
import { useI18n } from 'vue-i18n'

const tagStore = useTagStore()
const eventStore = useEventStore()
const { t } = useI18n()

// 加载所有数据
eventStore.loadEvents()

// 标签搜索
const searchText = ref('')
const filteredTags = computed(() => {
  if (!searchText.value) return tagStore.getAllTags()

  const search = searchText.value.toLowerCase()
  return tagStore.getAllTags().filter((tag) => {
    const name = getLocalizedText(tag.name)?.toLowerCase() || ''
    return name.includes(search)
  })
})

// 按颜色排序标签
const sortedTags = computed(() => {
  return [...filteredTags.value].sort((a, b) => {
    // 十六进制颜色值转换为HSL值的色相进行排序
    const colorA = a.color.replace('#', '')
    const colorB = b.color.replace('#', '')
    return colorA.localeCompare(colorB)
  })
})

// 标签颜色
const tagColorObject = (tag: { color: string }) => {
  return generateTagColorObject(tag.color)
}

// 获取标签图标
const getTagIcon = (type: TagType) => {
  if (type === 'participant') return Person20Regular
  if (type === 'location') return Location20Regular
  return Tag20Regular
}

// 是否有任何标签
const hasAnyTags = computed(() => {
  return (
    tagStore.participants.length > 0 || tagStore.locations.length > 0 || tagStore.tags.length > 0
  )
})
</script>

<style scoped>
.tag-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.search-container {
  padding: 12px 12px 8px 12px;
}

.tag-scrollbar {
  flex: 1;
  height: calc(100% - 60px);
}

.tag-list {
  height: 100%;
}

.tag-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
}

.tag-item {
  cursor: pointer;
  margin-right: 0;
}

.search-input {
  width: 100%;
}
</style>
