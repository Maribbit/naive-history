<template>
  <div class="tag-panel">
    <div class="search-container">
      <n-input v-model:value="searchText" placeholder="搜索标签..." clearable class="search-input">
        <template #prefix>
          <n-icon :component="Search20Regular" />
        </template>
      </n-input>
    </div>
    <n-scrollbar class="tag-scrollbar">
      <div class="tag-list">
        <n-empty v-if="!hasAnyTags" description="暂无标签" />
        <div v-else class="tag-grid">
          <n-tag
            v-for="tag in sortedTags"
            :key="tag.id"
            :color="tagColorObject(tag)"
            class="tag-item"
            size="small"
            @click="handleTagClick(tag)"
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

    <n-modal
      v-model:show="showTagDetail"
      preset="card"
      :title="selectedTag ? getLocalizedText(selectedTag.name) : ''"
      style="max-width: 80%"
    >
      <div v-if="selectedTag">
        <n-descriptions bordered>
          <n-descriptions-item label="ID">
            {{ selectedTag.id }}
          </n-descriptions-item>
          <n-descriptions-item label="中文名称">
            {{ selectedTag.name.zhCN || '未设置' }}
          </n-descriptions-item>
          <n-descriptions-item label="英文名称">
            {{ selectedTag.name.enUS || '未设置' }}
          </n-descriptions-item>
          <n-descriptions-item label="颜色">
            <div class="color-block" :style="{ backgroundColor: selectedTag.color }"></div>
            {{ selectedTag.color }}
          </n-descriptions-item>
          <n-descriptions-item label="类型">
            {{ getTagTypeName(selectedTag.type) }}
          </n-descriptions-item>
        </n-descriptions>

        <n-divider />

        <n-h3>相关事件</n-h3>
        <n-scrollbar style="max-height: 200px">
          <n-empty v-if="!relatedEvents.length" description="暂无相关事件" />
          <n-list v-else>
            <n-list-item v-for="event in relatedEvents" :key="event.id">
              <n-thing :title="getLocalizedText(event.title)" :description="event.date.toString()">
                {{ getLocalizedText(event.description) }}
              </n-thing>
            </n-list-item>
          </n-list>
        </n-scrollbar>
      </div>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTagStore, type TagType } from '@/stores/tagStore'
import { useEventStore } from '@/stores/eventStore'
import { getLocalizedText } from '@/utils/localization'
import { generateTagColorObject } from '@/utils/color'
import {
  NTag,
  NEmpty,
  NScrollbar,
  NInput,
  NIcon,
  NModal,
  NDescriptions,
  NDescriptionsItem,
  NDivider,
  NH3,
  NList,
  NListItem,
  NThing,
} from 'naive-ui'
import { Person20Regular, Location20Regular, Tag20Regular, Search20Regular } from '@vicons/fluent'
import type { RuntimeTag } from '@/types/runtime'

const tagStore = useTagStore()
const eventStore = useEventStore()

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

// 标签详情
const showTagDetail = ref(false)
const selectedTag = ref<(RuntimeTag & { type: TagType }) | null>(null)
const relatedEvents = computed(() => {
  if (!selectedTag.value) return []

  return eventStore.events.filter((event) => {
    const tagId = selectedTag.value?.id
    const type = selectedTag.value?.type

    if (type === 'participant') {
      return event.participants.some((p) => p.id === tagId)
    } else if (type === 'location') {
      return event.location.some((l) => l.id === tagId)
    } else {
      return event.tags.some((t) => t.id === tagId)
    }
  })
})

// 标签点击事件
const handleTagClick = (tag: RuntimeTag & { type: TagType }) => {
  selectedTag.value = tag
  showTagDetail.value = true
}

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

// 获取标签类型名称
const getTagTypeName = (type: TagType) => {
  const typeMap: Record<TagType, string> = {
    participant: '人物',
    location: '地点',
    tag: '标签',
  }
  return typeMap[type] || '未知'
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

.color-block {
  display: inline-block;
  width: 20px;
  height: 20px;
  margin-right: 8px;
  border-radius: 4px;
  vertical-align: middle;
}
</style>
