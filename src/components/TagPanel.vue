<template>
  <div class="tag-panel">
    <div class="search-container" :style="{ borderColor: 'none' }">
      <div class="search-wrapper">
        <n-input
          v-model:value="searchText"
          :placeholder="t('tag.search_placeholder')"
          class="search-input"
          size="medium"
        >
          <template #prefix>
            <n-icon :component="Search20Regular" />
          </template>
          <template #suffix>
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
          </template>
        </n-input>

        <!-- 过滤按钮组 -->
      </div>
    </div>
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
import { ref, computed } from 'vue'
import { useTagStore } from '@/stores/tagStore'
import { useEventStore } from '@/stores/eventStore'
import { getLocalizedText } from '@/utils/localization'
import { NEmpty, NScrollbar, NInput, NIcon, NButton, NTooltip } from 'naive-ui'
import IconTag from './IconTag.vue'
import { Person20Regular, Tag20Regular, Search20Regular } from '@vicons/fluent'
import { useI18n } from 'vue-i18n'
import type { RuntimeTagUnion } from '@/types/runtime'

const tagStore = useTagStore()
const eventStore = useEventStore()
const { t } = useI18n()

// 加载所有数据
eventStore.loadEvents()

// 标签类型过滤器(单选)
const activeFilterType = ref<'person' | 'tag' | null>(null)

// 设置标签类型过滤
const setTagTypeFilter = (type: 'person' | 'tag') => {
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
const filteredTags = computed<RuntimeTagUnion[]>(() => {
  // 先获取所有带类型的标签
  let tags = tagStore.allTags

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

.search-container {
  flex-shrink: 0;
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
</style>
