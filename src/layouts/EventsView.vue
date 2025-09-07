<template>
  <div class="container">
    <div class="content">
      <!-- Drop area when no rails exist -->
      <div
        v-if="allRails.length === 0"
        class="drop-area empty-drop-area"
        :class="{
          'drop-area-active-tag': dragTagStore.isDraggingTag,
        }"
        @dragover.prevent
        @drop="(event) => addFirstRail(event)"
      >
        <span class="empty-drop-area-text">{{ emptyDropAreaText }}</span>
      </div>

      <template v-for="(rail, index) in allRails" :key="rail.id">
        <div
          class="drop-area"
          :class="{
            'drop-area-active-tag': dragTagStore.isDraggingTag,
            'drop-area-active-rail': dragTagStore.isDraggingRail,
          }"
          v-if="index === 0"
          @dragover.prevent
          @drop="(event) => addRailBefore(rail.id, event)"
        ></div>
        <event-list
          :rail-id="rail.id"
          :events="getRailRelatedEvents(rail)"
          :loading="eventStore.isLoading"
          :error="eventStore.error"
          :rail-tags="rail.tags"
          :tags-relation="rail.tagsRelation"
        />
        <div
          class="drop-area"
          :class="{
            'drop-area-active-tag': dragTagStore.isDraggingTag,
            'drop-area-active-rail': dragTagStore.isDraggingRail,
          }"
          @dragover.prevent
          @drop="(event) => addRailAfter(rail.id, event)"
        ></div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import EventList from './EventList.vue'
import { useEventStore } from '@/stores/eventStore'
import { storeToRefs } from 'pinia'
import { useRailStore, type EventRail } from '@/stores/railStore'
import { hasTagById } from '@/utils/tag-util'
import { computed } from 'vue'
import { useDragTagStore } from '@/stores'
import { useI18n } from 'vue-i18n'

const eventStore = useEventStore()
const { events, isLoading } = storeToRefs(eventStore)

const railStore = useRailStore()
const allRails = computed(() => railStore.rails)

const { t } = useI18n()
const emptyDropAreaText = computed(() => t('rail.drag_tags_here_to_create_first_rail'))

const getRailRelatedEvents = (rail: EventRail) => {
  // Return empty array if events are still loading
  if (isLoading.value || events.value.length === 0) {
    return []
  }

  if (rail.tags.length === 0) {
    return events.value
  }

  if (rail.tagsRelation === 'disjunctive') {
    return events.value.filter((event) => rail.tags.some((tag) => hasTagById(event.tags, tag)))
  }

  if (rail.tagsRelation === 'conjunctive') {
    return events.value.filter((event) => rail.tags.every((tag) => hasTagById(event.tags, tag)))
  }

  return []
}

const dragTagStore = useDragTagStore()

const addRailAfter = (railId: string, event: DragEvent) => {
  event.preventDefault()

  const dragData = dragTagStore.getDragData(event.dataTransfer!)
  if (!dragData) return

  // Handle tag drops
  if (dragData.type === 'tag') {
    railStore.addRailAfter(railId, {
      tags: [dragData.tag],
      tagsRelation: 'conjunctive',
    })
  }
  // Handle rail drops (moving rails)
  else if (dragData.type === 'rail') {
    // Prevent dropping rail onto itself
    if (dragData.railId !== railId) {
      railStore.moveRailAfter(dragData.railId, railId)
    }
  }
}

const addRailBefore = (railId: string, event: DragEvent) => {
  event.preventDefault()

  const dragData = dragTagStore.getDragData(event.dataTransfer!)
  if (!dragData) return

  // Handle tag drops
  if (dragData.type === 'tag') {
    railStore.addRailBefore(railId, {
      tags: [dragData.tag],
      tagsRelation: 'conjunctive',
    })
  }
  // Handle rail drops (moving rails)
  else if (dragData.type === 'rail') {
    // Prevent dropping rail onto itself
    if (dragData.railId !== railId) {
      railStore.moveRailBefore(dragData.railId, railId)
    }
  }
}

const addFirstRail = (event: DragEvent) => {
  event.preventDefault()

  const dragData = dragTagStore.getDragData(event.dataTransfer!)
  if (!dragData) return

  // Only handle tag drops when creating the first rail
  if (dragData.type === 'tag') {
    // Create a new rail with a unique ID and add it to the rails array
    const newRail = {
      id: crypto.randomUUID(),
      tags: [dragData.tag],
      tagsRelation: 'conjunctive' as const,
    }
    railStore.rails.push(newRail)
  }
}
</script>

<style scoped>
.container {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.content {
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.drop-area {
  width: 2%;
  min-width: 5px;
  max-width: 20px;
  height: 100%;
  background-color: transparent;
  transition: background-color 0.2s ease;
}

.empty-drop-area {
  width: 100%;
  min-width: 100px;
  max-width: none;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.empty-drop-area-text {
  color: #999;
  font-size: 14px;
  pointer-events: none;
}

.drop-area-active-tag {
  background-color: rgba(32, 128, 240, 0.2); /* Blue for tag drops */
}

.drop-area-active-rail {
  background-color: rgba(208, 48, 80, 0.2); /* Red for rail moves */
}
</style>
