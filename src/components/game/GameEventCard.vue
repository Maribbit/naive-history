<template>
  <n-card class="game-event-card" size="small" :class="{ 'has-time': !!assignedTimeLabel }">
    <template #header>
      <div class="event-header">
        <n-h6 style="margin: 0">{{ getLocalizedText(gameEvent.event.title) }}</n-h6>
        <div class="time-assignment">
          <div v-if="assignedTimeLabel" class="assigned-time">
            <n-tag type="info" size="small">
              {{ formatDate(assignedTimeLabel.date) }}
            </n-tag>
            <n-button size="tiny" text @click="$emit('removeTime', gameEvent.id)">
              <n-icon><close-sharp /></n-icon>
            </n-button>
          </div>
          <div
            v-else
            class="drop-zone"
            @drop="handleDrop"
            @dragover.prevent
            @dragenter.prevent
            @dragenter="handleDragEnter"
            @dragleave="handleDragLeave"
            :class="{ dragover: isDragOver }"
          >
            {{ t('game.playing.drag_time_here') }}
          </div>
        </div>
      </div>
    </template>

    <n-p style="margin: 0">
      {{ getLocalizedText(gameEvent.event.description) }}
    </n-p>
  </n-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { NCard, NH6, NP, NTag, NButton, NIcon } from 'naive-ui'
import { CloseSharp } from '@vicons/material'
import type { GameEvent, TimeLabel } from '@/types/game'
import { getLocalizedText } from '@/utils/localization'
import { useI18n } from 'vue-i18n'
import { FuzzyDate } from 'fuzzy-date-ts'

const { t } = useI18n()

const props = defineProps<{
  gameEvent: GameEvent
  assignedTimeLabel?: TimeLabel
}>()

const emit = defineEmits<{
  assignTime: [timeLabelId: string, eventId: string]
  removeTime: [eventId: string]
}>()

const isDragOver = ref(false)

const formatDate = (fuzzyDate: FuzzyDate): string => {
  return fuzzyDate.toString()
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  isDragOver.value = false
  const timeLabelId = event.dataTransfer?.getData('text/plain')
  if (timeLabelId) {
    emit('assignTime', timeLabelId, props.gameEvent.id)
  }
}

const handleDragEnter = () => {
  isDragOver.value = true
}

const handleDragLeave = (event: DragEvent) => {
  // 只有当真正离开元素时才设置为false
  const target = event.currentTarget as HTMLElement
  const related = event.relatedTarget as HTMLElement
  if (!target?.contains(related)) {
    isDragOver.value = false
  }
}
</script>

<style scoped>
.game-event-card {
  transition: all 0.2s ease;
}

.game-event-card.has-time {
  border-color: #36ad6a;
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.time-assignment {
  flex-shrink: 0;
  min-width: 120px;
}

.assigned-time {
  display: flex;
  align-items: center;
  gap: 4px;
}

.drop-zone {
  padding: 8px;
  border: 2px dashed #d9d9d9;
  border-radius: 4px;
  text-align: center;
  font-size: 12px;
  color: #999;
  min-height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.drop-zone:hover,
.drop-zone.dragover {
  border-color: #36ad6a;
  background-color: #f6ffed;
  color: #36ad6a;
}
</style>
