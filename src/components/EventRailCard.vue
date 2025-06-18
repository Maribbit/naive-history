<template>
  <n-card
    size="small"
    content-style="padding-bottom: 0;"
    :hoverable="true"
    @mouseenter="hoverEventStore.startHovering(event)"
    @mouseleave="hoverEventStore.stopHovering()"
  >
    <template #header>
      <n-h6 @click="toggleExpand">{{ event.date.toString() }}</n-h6>
      <n-h5 @click="toggleExpand">{{ getLocalizedText(event.title) }}</n-h5>
    </template>
    <n-p v-if="isExpanded">{{ getLocalizedText(event.description) }}</n-p>
    <template #footer v-if="isExpanded">
      <div class="tags-container" :class="{ 'tag-pool-active': dragTagStore.isDragging }">
        <!-- 人物标签 -->
        <div v-if="event.participants.length > 0" class="tag-group">
          <icon-tag
            v-for="person in event.participants"
            :key="person.id"
            :tag="person"
            type="person"
          />
        </div>
        <!-- 普通标签 -->
        <div v-if="event.tags.length > 0" class="tag-group">
          <icon-tag v-for="tag in event.tags" :key="tag.id" :tag="tag" type="tag" />
        </div>
      </div>
      <div class="button-group">
        <n-icon class="button" @click="handleEdit"><edit20-regular /></n-icon>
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
import { Edit20Regular } from '@vicons/fluent'
import { NIcon } from 'naive-ui'
import { useDragTagStore } from '@/stores/dragTagStore'
import { useDrawerStore } from '@/stores/drawerStore'
import { useHoverEventStore } from '@/stores/hoverEventStore'

const { event } = defineProps<{
  event: RuntimeEvent
}>()

const dragTagStore = useDragTagStore()

const hoverEventStore = useHoverEventStore()

const isExpanded = ref(false)

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}

const drawerStore = useDrawerStore()

const handleEdit = () => {
  drawerStore.openEventDrawer(event)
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
.n-h6,
.n-h5 {
  cursor: pointer;
}
.button-group {
  display: flex;
  justify-content: end;
}
.button {
  cursor: pointer;
}

.tag-pool-active {
  background-color: rgba(0, 128, 255, 0.1);
}
</style>
