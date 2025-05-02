<template>
  <div
    class="event-card"
    :style="{
      borderColor: themeVars.borderColor,
      backgroundColor: themeVars.cardColor,
      boxShadow: isExpanded ? `0 4px 12px rgba(0, 0, 0, 0.1)` : 'none',
    }"
    @click="toggleExpand"
  >
    <div class="event-card-header">
      <div class="event-title" :style="{ color: themeVars.textColor1 }">
        {{ getLocalizedText(event.title) }}
      </div>
      <n-tag :color="getTagColorObject(event.tags[0])" size="small">
        {{ event.date.toString() }}
      </n-tag>
    </div>

    <div v-if="isExpanded" class="event-card-content">
      <n-text>{{ getLocalizedText(event.description) }}</n-text>

      <div class="tags-container">
        <!-- 人物标签 -->
        <div v-if="event.participants.length > 0" class="tag-group">
          <icon-tag
            v-for="person in event.participants"
            :key="person.id"
            :tag="person"
            type="participant"
          />
        </div>

        <!-- 地点标签 -->
        <div v-if="event.location.length > 0" class="tag-group">
          <icon-tag
            v-for="location in event.location"
            :key="location.id"
            :tag="location"
            type="location"
          />
        </div>

        <!-- 普通标签 -->
        <div v-if="event.tags.length > 0" class="tag-group">
          <icon-tag v-for="tag in event.tags" :key="tag.id" :tag="tag" type="tag" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { getLocalizedText } from '@/utils/localization'
import { generateTagColorObject } from '@/utils/color'
import type { RuntimeEvent } from '@/types/runtime'
import { NTag, NText } from 'naive-ui'
import { useTheme } from '@/composables/useTheme'
import IconTag from './IconTag.vue'

const { event } = defineProps<{
  event: RuntimeEvent
}>()

const { themeVars } = useTheme()
const isExpanded = ref(false)

// 获取标签颜色对象
const getTagColorObject = (item: { color: string } | undefined) => {
  return generateTagColorObject(item?.color)
}

// 切换展开状态
const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}
</script>

<style scoped>
.event-card {
  border-radius: 8px;
  border-width: 1px;
  border-style: solid;
  padding: 12px;
  margin-bottom: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.event-card:hover {
  transform: translateY(-2px);
}

.event-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.event-title {
  font-weight: bold;
  flex: 1;
}

.event-card-content {
  margin-top: 8px;
}

.tags-container {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
