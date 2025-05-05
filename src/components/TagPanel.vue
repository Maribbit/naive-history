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
              :type="tagTypeFilters.includes('person') ? 'primary' : 'default'"
              @click="toggleTagTypeFilter('person')"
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
              :type="tagTypeFilters.includes('location') ? 'primary' : 'default'"
              @click="toggleTagTypeFilter('location')"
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
              :type="tagTypeFilters.includes('tag') ? 'primary' : 'default'"
              @click="toggleTagTypeFilter('tag')"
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
              :selected="selectedTag?.id === tag.id"
              @click="selectTag(tag, tag.type)"
            />
          </div>
        </div>
      </n-scrollbar>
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
        <n-p depth="3">{{ t('tag.please_select_one_to_see_detail') }}</n-p>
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
} from '@vicons/fluent'
import { useI18n } from 'vue-i18n'
import { useThemeVars } from 'naive-ui'
import type { RuntimeTagUnion } from '@/types/runtime'
import AddTagModal from './AddTagModal.vue'

const themeVars = useThemeVars()
const tagStore = useTagStore()
const eventStore = useEventStore()
const { t } = useI18n()

const showAddTagModal = ref<boolean>(false)

const openAddTagModal = () => {
  showAddTagModal.value = true
}

// 选中的标签
const selectedTag = ref<RuntimeTagUnion | null>(null)
const selectedTagType = ref<TagType | null>(null)

// 选择标签
const selectTag = (tag: RuntimeTagUnion, type: TagType) => {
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

// 标签类型过滤器(多选)
const tagTypeFilters = ref<TagType[]>([])

// 切换标签类型过滤
const toggleTagTypeFilter = (type: TagType) => {
  if (tagTypeFilters.value.includes(type)) {
    // 如果已选中，则移除
    tagTypeFilters.value = tagTypeFilters.value.filter((t) => t !== type)
  } else {
    // 否则，添加到选中列表
    tagTypeFilters.value.push(type)
  }
}

// 标签搜索
const searchText = ref('')
const filteredTags = computed(() => {
  // 先获取所有带类型的标签
  let tags = tagStore.getAllTags()

  // 按类型过滤(支持多选)
  if (tagTypeFilters.value.length > 0) {
    tags = tags.filter((tag) => tagTypeFilters.value.includes(tag.type))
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
