<template>
  <div class="tag-panel">
    <div class="search-container" :style="{ borderColor: themeVars.borderColor }">
      <div class="search-wrapper">
        <n-input
          v-model:value="searchText"
          :placeholder="t('tag.search_placeholder')"
          class="search-input"
          size="small"
        >
          <template #prefix>
            <n-icon :component="Search20Regular" />
          </template>
        </n-input>

        <!-- 过滤按钮组 -->
        <n-tooltip placement="bottom" trigger="hover">
          <template #trigger>
            <n-button
              circle
              size="small"
              :type="activeFilterType === 'person' ? 'primary' : 'default'"
              @click="setTagTypeFilter('person')"
              class="filter-button"
            >
              <template #icon>
                <n-icon :component="Person20Regular" />
              </template>
            </n-button>
          </template>
          {{ t('tag.person') }}
        </n-tooltip>

        <n-tooltip placement="bottom" trigger="hover">
          <template #trigger>
            <n-button
              circle
              size="small"
              :type="activeFilterType === 'location' ? 'primary' : 'default'"
              @click="setTagTypeFilter('location')"
              class="filter-button"
            >
              <template #icon>
                <n-icon :component="Location20Regular" />
              </template>
            </n-button>
          </template>
          {{ t('tag.location') }}
        </n-tooltip>

        <n-tooltip placement="bottom" trigger="hover">
          <template #trigger>
            <n-button
              circle
              size="small"
              :type="activeFilterType === 'tag' ? 'primary' : 'default'"
              @click="setTagTypeFilter('tag')"
              class="filter-button"
            >
              <template #icon>
                <n-icon :component="Tag20Regular" />
              </template>
            </n-button>
          </template>
          {{ t('tag.tag') }}
        </n-tooltip>
      </div>
    </div>
    <n-button @click="openAddTagModal" secondary size="tiny">
      <template #icon>
        <n-icon :component="AddCircle20Regular" />
      </template>
      {{ t('tag.add_new_tag') }}
    </n-button>
    <AddTagModal v-model:show="showAddTagModal" />
    <CreateEventModal v-model:show="showCreateEventModal" :tags="tagPool" />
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
              :selected="tagPool.some((t) => t.id === tag.id)"
              @click="selectTag(tag, tag.type)"
              draggable="true"
              @dragstart="onDragStart($event, tag)"
              @dragend="onDragEnd"
            />
          </div>
        </div>
      </n-scrollbar>

      <!-- 标签池 -->
      <div
        class="tag-pool"
        :style="{ borderColor: themeVars.borderColor }"
        :class="{ 'tag-pool-active': isTagPoolActive }"
        @dragover.prevent
        @drop="onTagDropped"
      >
        <div v-if="tagPool.length === 0" class="tag-pool-empty">
          <n-p depth="3">{{ t('tag.drag_tags_here_to_create_event') }}</n-p>
        </div>
        <div v-else class="tag-pool-content">
          <icon-tag
            v-for="tag in tagPool"
            :key="tag.id"
            :tag="tag"
            class="tag-pool-item"
            :type="tag.type"
            @close="removeFromPool(tag)"
          />
        </div>
        <div class="tag-pool-buttons">
          <n-button v-if="tagPool.length > 0" size="tiny" @click="clearTagPool">
            <template #icon>
              <n-icon :component="Delete20Regular" />
            </template>
            {{ t('tag.clear_selected') }}
          </n-button>
          <n-button v-if="tagPool.length > 0" size="tiny" @click="createEvent">
            <template #icon>
              <n-icon :component="AddCircle20Regular" />
            </template>
            {{ t('tag.create_event') }}
          </n-button>
        </div>
      </div>

      <!-- 标签详细信息 -->
      <div
        class="tag-details"
        v-if="selectedTag"
        :style="{
          borderTop: `1px solid ${selectedTag.color}`,
        }"
      >
        <div class="tag-header">
          <icon-tag :tag="selectedTag" :type="selectedTagType" />
          <n-button quaternary size="tiny" class="filter-button">
            <template #icon>
              <n-icon :component="Edit20Regular" />
            </template>
          </n-button>
        </div>
        <div class="tag-details-content">
          <div class="tag-description">
            <template v-if="selectedTag.description">
              <n-p depth="1">{{ getLocalizedText(selectedTag.description) }}</n-p>
            </template>
            <template v-else>
              <n-p depth="2" class="no-description">{{ t('tag.no_description') }}</n-p>
            </template>
          </div>
        </div>
      </div>
      <div v-else class="tag-prompt" :style="{ borderColor: themeVars.borderColor }">
        <n-p depth="3">{{ t('tag.please_click_one_to_see_detail') }}</n-p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTagStore, type TagType } from '@/stores/tagStore'
import { useEventStore } from '@/stores/eventStore'
import { getLocalizedText } from '@/utils/localization'
import { NEmpty, NScrollbar, NInput, NIcon, NButton, NTooltip, NP } from 'naive-ui'
import IconTag from './IconTag.vue'
import {
  Person20Regular,
  Location20Regular,
  Tag20Regular,
  Search20Regular,
  Edit20Regular,
  AddCircle20Regular,
  Delete20Regular,
} from '@vicons/fluent'
import { useI18n } from 'vue-i18n'
import { useThemeVars } from 'naive-ui'
import type { RuntimeTagUnion } from '@/types/runtime'
import AddTagModal from './AddTagModal.vue'
import CreateEventModal from './CreateEventModal.vue'

const themeVars = useThemeVars()
const tagStore = useTagStore()
const eventStore = useEventStore()
const { t } = useI18n()

const showAddTagModal = ref<boolean>(false)
const showCreateEventModal = ref<boolean>(false)

const openAddTagModal = () => {
  showAddTagModal.value = true
}

// 创建事件方法
const createEvent = () => {
  if (tagPool.value.length > 0) {
    showCreateEventModal.value = true
  }
}

// 选中的标签
const selectedTag = ref<RuntimeTagUnion | null>(null)
const selectedTagType = ref<TagType | null>(null)

// 扩展包含类型的标签类型
export type TagWithType = RuntimeTagUnion & { type: TagType }

// 标签池
const tagPool = ref<TagWithType[]>([])
const isTagPoolActive = ref(false)

// 拖拽相关方法
const onDragStart = (event: DragEvent, tag: TagWithType) => {
  if (event.dataTransfer) {
    event.dataTransfer.setData('tagId', tag.id)
    event.dataTransfer.setData('tagType', tag.type)
    isTagPoolActive.value = true
  }
}

const onDragEnd = () => {
  isTagPoolActive.value = false
}

const onTagDropped = (event: DragEvent) => {
  event.preventDefault()

  if (event.dataTransfer) {
    const tagId = event.dataTransfer.getData('tagId')
    const tagType = event.dataTransfer.getData('tagType') as TagType

    // 查找被拖拽的标签
    const allTags = tagStore.getAllTags()
    const droppedTag = allTags.find((tag) => tag.id === tagId && tag.type === tagType) as
      | TagWithType
      | undefined

    if (droppedTag && !tagPool.value.some((tag) => tag.id === tagId)) {
      tagPool.value.push(droppedTag)
    }
  }

  isTagPoolActive.value = false
}

// 从标签池移除标签
const removeFromPool = (tag: TagWithType) => {
  tagPool.value = tagPool.value.filter((t) => t.id !== tag.id)
}

// 清空标签池
const clearTagPool = () => {
  tagPool.value = []
}

// 选择标签
const selectTag = (tag: TagWithType, type: TagType) => {
  if (selectedTag.value?.id === tag.id) {
    // 如果点击的是已选中的标签，取消选择
    selectedTag.value = null
    selectedTagType.value = null
  } else {
    // 否则，选择新标签
    selectedTag.value = tag
    selectedTagType.value = type
  }
}

// 加载所有数据
eventStore.loadEvents()

// 标签类型过滤器(单选)
const activeFilterType = ref<TagType | null>(null)

// 设置标签类型过滤
const setTagTypeFilter = (type: TagType) => {
  // 如果当前已选中该类型，则取消选择
  if (activeFilterType.value === type) {
    activeFilterType.value = null
  } else {
    // 否则选择新类型
    activeFilterType.value = type
  }
}

// 标签搜索
const searchText = ref('')
const filteredTags = computed<TagWithType[]>(() => {
  // 先获取所有带类型的标签
  let tags = tagStore.getAllTags() as TagWithType[]

  // 按类型过滤(单选)
  if (activeFilterType.value) {
    tags = tags.filter((tag) => tag.type === activeFilterType.value)
  }

  // 然后按搜索文本过滤
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    return tags.filter((tag) => {
      const name = getLocalizedText(tag.name)?.toLowerCase() || ''
      return name.includes(search)
    })
  }

  return tags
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

// 是否有任何标签
const hasAnyTags = computed(() => {
  return tagStore.people.length > 0 || tagStore.locations.length > 0 || tagStore.tags.length > 0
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

.search-container {
  padding: 2px;
  flex-shrink: 0;
  border-bottom: 1px solid;
  height: 34px;
  display: flex;
  align-items: center;
}

.search-wrapper {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0;
  gap: 2px;
}

.search-input {
  flex: 1;
}

.filter-button {
  margin: 0;
  position: relative;
  transition: all 0.2s ease;
}

/* 标签池样式 */
.tag-pool {
  margin: 8px;
  padding: 8px;
  min-height: 50px;
  border: 1px dashed;
  transition: all 0.1s ease;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  flex-shrink: 0;
}

.tag-pool-active {
  background-color: rgba(0, 128, 255, 0.1);
  border-style: solid;
}

.tag-pool-empty {
  width: 100%;
  text-align: center;
  font-style: italic;
}

.tag-pool-content {
  padding: 8px;
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.tag-pool-buttons {
  display: flex;
  gap: 8px;
  margin-left: auto;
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

.tag-item {
  cursor: pointer;
  margin-right: 0;
  transition: all 0.2s ease;
}

.tag-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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
  display: flex;
  justify-content: space-between;
}

.tag-description {
  padding: 8px 12px;
}

.no-description {
  font-style: italic;
}

.tag-prompt {
  border-top: 1px solid;
  padding: 8px 12px;
  font-style: italic;
}
</style>
