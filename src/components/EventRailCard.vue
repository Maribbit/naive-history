<template>
  <n-card size="small" content-style="padding-bottom: 0;">
    <template #header>
      <n-h5 @click="toggleExpand">{{ getLocalizedText(event.title) }}</n-h5>
    </template>
    <template #header-extra>
      <n-h6>{{ event.date.toString() }}</n-h6>
    </template>
    <n-p v-if="isExpanded">{{ getLocalizedText(event.description) }}</n-p>
    <template #footer v-if="isExpanded">
      <div class="tags-container">
        <!-- 地点标签 -->
        <div v-if="event.location.length > 0" class="tag-group">
          <icon-tag
            v-for="location in event.location"
            :key="location.id"
            :tag="location"
            type="location"
          />
        </div>
        <!-- 人物标签 -->
        <div v-if="event.participants.length > 0" class="tag-group">
          <icon-tag
            v-for="person in event.participants"
            :key="person.id"
            :tag="person"
            type="participant"
          />
        </div>
        <!-- 普通标签 -->
        <div v-if="event.tags.length > 0" class="tag-group">
          <icon-tag v-for="tag in event.tags" :key="tag.id" :tag="tag" type="tag" />
        </div>
      </div>
    </template>
  </n-card>
</template>

<script setup lang="ts">
import type { RuntimeEvent } from '@/types/runtime'
import { getLocalizedText } from '@/utils/localization'
import { NCard, NP, NH5, NH6 } from 'naive-ui'
import { ref } from 'vue'
import IconTag from './IconTag.vue'

const { event } = defineProps<{
  event: RuntimeEvent
}>()

const isExpanded = ref(false)

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}
</script>

<style scoped>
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
.n-h5 {
  cursor: pointer;
}
</style>
