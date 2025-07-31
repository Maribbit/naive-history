<template>
  <div class="container">
    <div class="content">
      <template v-for="(rail, index) in allRails" :key="rail.id">
        <div
          class="drop-area"
          :class="{
            'drop-area-active': dragTagStore.isDragging,
          }"
          v-if="index === 0"
          @dragover.prevent
          @drop="addRailBefore(rail.id)"
        ></div>
        <event-list
          :rail-id="rail.id"
          :events="getRailRelatedEvents(rail)"
          :title="getRailTitle(rail)"
          :loading="eventStore.isLoading"
          :error="eventStore.error"
          :rail-tags="rail.tags"
          :tags-relation="rail.tagsRelation"
        />
        <div
          class="drop-area"
          :class="{
            'drop-area-active': dragTagStore.isDragging,
          }"
          @dragover.prevent
          @drop="addRailAfter(rail.id)"
        ></div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import EventList from './EventList.vue'
import { useI18n } from 'vue-i18n'
import { useEventStore } from '@/stores/eventStore'
import { storeToRefs } from 'pinia'
import { useRailStore, type EventRail } from '@/stores/railStore'
import { getLocalizedText } from '@/utils/localization'
import { hasTagById } from '@/utils/tag-util'
import { computed } from 'vue'
import { useDragTagStore } from '@/stores'

const eventStore = useEventStore()
const { events, isLoading } = storeToRefs(eventStore)

const railStore = useRailStore()
const allRails = computed(() => railStore.rails)

const getRailTitle = (rail: EventRail): string => {
  if (rail.tags.length === 0) {
    return t('panel.all_events')
  }
  if (rail.tags.length === 1) {
    return getLocalizedText(rail.tags[0].name)
  }
  if (rail.tags.length === 2) {
    return `${getLocalizedText(rail.tags[0].name)}, ${getLocalizedText(rail.tags[1].name)}`
  }
  return `${getLocalizedText(rail.tags[0].name)}, ${getLocalizedText(rail.tags[1].name)}...`
}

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

const { t } = useI18n()

const dragTagStore = useDragTagStore()

const addRailAfter = (railId: string) => {
  if (dragTagStore.isDragging && dragTagStore.draggingTag) {
    railStore.addRailAfter(railId, {
      tags: [dragTagStore.draggingTag],
      tagsRelation: 'conjunctive',
    })
  }
}

const addRailBefore = (railId: string) => {
  if (dragTagStore.isDragging && dragTagStore.draggingTag) {
    railStore.addRailBefore(railId, {
      tags: [dragTagStore.draggingTag],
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
  justify-content: center;
  align-items: center;
}

.drop-area {
  width: 2%;
  min-width: 5px;
  max-width: 20px;
  height: 100%;
  background-color: transparent;
}

.drop-area-active {
  background-color: rgba(110, 110, 110, 0.2);
}
</style>
