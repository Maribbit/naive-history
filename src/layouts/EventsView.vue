<template>
  <div class="container">
    <draggable
      v-if="allRails.length > 0"
      v-model="railsModel"
      item-key="id"
      class="content"
      handle=".drag-handle"
      :animation="200"
    >
      <template #item="{ element }">
        <div class="rail-wrapper">
          <div
            class="drop-area"
            :class="{
              'drop-area-active-tag': dragTagStore.isDragging,
            }"
            @dragover.prevent
            @drop="(event) => addRailBefore(element.id, event)"
          ></div>
          <event-list
            :rail-id="element.id"
            :events="getRailRelatedEvents(element)"
            :loading="eventStore.isLoading"
            :error="eventStore.error"
            :rail-tags="element.tags"
            :tags-relation="element.tagsRelation"
          />
        </div>
      </template>
      <template #footer>
        <div
          class="drop-area final-drop-area"
          :class="{
            'drop-area-active-tag': dragTagStore.isDragging,
          }"
          @dragover.prevent
          @drop="(event) => addRailAfterLast(event)"
        ></div>
      </template>
    </draggable>

    <div v-else class="content">
      <div
        class="drop-area empty-drop-area"
        :class="{
          'drop-area-active-tag': dragTagStore.isDragging,
        }"
        @dragover.prevent
        @drop="(event) => addFirstRail(event)"
      >
        <span class="empty-drop-area-text">{{ emptyDropAreaText }}</span>
      </div>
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
import draggable from 'vuedraggable'

const eventStore = useEventStore()
const { events, isLoading } = storeToRefs(eventStore)

const railStore = useRailStore()
const allRails = computed(() => railStore.rails)

const railsModel = computed({
  get: () => railStore.rails,
  set: (value) => {
    railStore.rails = value
  },
})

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

const addRailAfterLast = (event: DragEvent) => {
  event.preventDefault()
  const dragData = dragTagStore.getDragData(event.dataTransfer!)
  if (!dragData || dragData.type !== 'tag') return

  const lastRail = allRails.value[allRails.value.length - 1]
  if (lastRail) {
    railStore.addRailAfter(lastRail.id, {
      tags: [dragData.tag],
      tagsRelation: 'conjunctive',
    })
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
  /* justify-content: center; */
  align-items: center;
  overflow-x: auto;
}

.rail-wrapper {
  display: flex;
  height: 100%;
  align-items: center;
}

.drop-area {
  width: 20px;
  min-width: 20px;
  height: 100%;
  background-color: transparent;
  transition: background-color 0.2s ease;
  flex-shrink: 0;
}

.final-drop-area {
  width: 20px;
  min-width: 20px;
  height: 100%;
  flex-shrink: 0;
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
</style>
