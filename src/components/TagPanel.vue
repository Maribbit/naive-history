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
    <div class="content-container">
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
              :bordered="selectedTag?.id === tag.id"
              @click="selectTag(tag)"
              :style="
                selectedTag?.id === tag.id
                  ? { border: '2px solid var(--n-border-color)', fontWeight: 'bold' }
                  : {}
              "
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

      <!-- 标签详细信息 -->
      <div class="tag-details" v-if="selectedTag">
        <div class="tag-details-content">
          <div
            class="tag-description"
            :style="{
              borderLeft: `4px solid ${selectedTag.color}`,
              borderRight: `4px solid ${selectedTag.color}`,
            }"
          >
            <template v-if="selectedTag.description">
              <p>{{ getLocalizedText(selectedTag.description) }}</p>
            </template>
            <template v-else>
              <p class="no-description">{{ t('tag.no_description') }}</p>
            </template>
          </div>
        </div>

        <div
          class="tag-header"
          :style="{
            backgroundColor: selectedTag.color,
          }"
        >
          <n-h5
            class="tag-name"
            :style="{
              color: getOptimalTextColor(selectedTag.color),
            }"
            >{{ getLocalizedText(selectedTag.name) }}</n-h5
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTagStore, type TagType } from '@/stores/tagStore'
import { useEventStore } from '@/stores/eventStore'
import { getLocalizedText } from '@/utils/localization'
import { generateTagColorObject, getOptimalTextColor } from '@/utils/color'
import { NTag, NEmpty, NScrollbar, NInput, NIcon, NH5 } from 'naive-ui'
import { Person20Regular, Location20Regular, Tag20Regular, Search20Regular } from '@vicons/fluent'
import { useI18n } from 'vue-i18n'
import type { Tag } from '@/types/core'

const tagStore = useTagStore()
const eventStore = useEventStore()
const { t } = useI18n()

// 选中的标签
const selectedTag = ref<Tag | null>(null)

// 选择标签
const selectTag = (tag: Tag) => {
  if (selectedTag.value?.id === tag.id) {
    // 如果点击的是已选中的标签，取消选择
    selectedTag.value = null
  } else {
    // 否则，选择新标签
    selectedTag.value = tag
  }
}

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
  flex-shrink: 0;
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
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
}

.tag-item {
  cursor: pointer;
  margin-right: 0;
  transition: all 0.2s ease;
}

.tag-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.search-input {
  width: 100%;
}

/* 标签详细信息样式 */
.tag-details {
  margin-top: auto;
  background-color: var(--n-color);
  flex-shrink: 0;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
}

.tag-header {
  text-align: center;
  order: 2;
}

.tag-name {
  margin: 0;
  font-weight: bold;
}

.tag-details-content {
  padding: 12px 16px;
  order: 1;
}

.tag-description {
  padding: 8px 12px;
  border-radius: 4px;
}

.tag-description p {
  margin: 0;
  line-height: 1.5;
}

.no-description {
  font-style: italic;
}
</style>
