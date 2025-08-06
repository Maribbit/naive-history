<template>
  <div class="game-playing">
    <n-space vertical size="large">
      <!-- 游戏进度 -->
      <div class="game-header">
        <n-progress
          :percentage="(currentRoundNumber / config.totalRounds) * 100"
          type="line"
          :show-indicator="false"
        />
        <n-text style="margin-top: 8px; display: block; text-align: center">
          {{ t('game.round_progress', { current: currentRoundNumber, total: config.totalRounds }) }}
        </n-text>
      </div>

      <!-- 时间标签池 -->
      <div class="time-labels-section">
        <n-h4>{{ t('game.playing.time_labels') }}</n-h4>
        <div class="time-labels-pool">
          <n-tag
            v-for="timeLabel in availableTimeLabels"
            :key="timeLabel.id"
            class="time-label"
            draggable="true"
            @dragstart="onTimeLabelDragStart($event, timeLabel)"
          >
            {{ formatDate(timeLabel.date) }}
          </n-tag>
        </div>
      </div>

      <!-- 事件列表 -->
      <div class="events-section">
        <n-h4>{{ t('game.playing.events') }}</n-h4>
        <n-space vertical size="medium">
          <game-event-card
            v-for="gameEvent in currentRound?.events"
            :key="gameEvent.id"
            :game-event="gameEvent"
            :assigned-time-label="getAssignedTimeLabel(gameEvent.id)"
            @assign-time="handleAssignTime"
            @remove-time="handleRemoveTime"
          />
        </n-space>
      </div>

      <!-- 操作按钮 -->
      <n-space justify="end">
        <n-button @click="$emit('cancel')">
          {{ t('common.cancel') }}
        </n-button>
        <n-button type="primary" :disabled="!canSubmit" @click="$emit('submit')">
          {{ t('game.playing.submit_round') }}
        </n-button>
      </n-space>
    </n-space>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { NSpace, NH4, NText, NProgress, NTag, NButton } from 'naive-ui'
import { useGameStore } from '@/stores/gameStore'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import GameEventCard from './GameEventCard.vue'
import type { TimeLabel } from '@/types/game'
import { FuzzyDate } from 'fuzzy-date-ts'

const { t } = useI18n()

defineEmits<{
  submit: []
  cancel: []
}>()

const gameStore = useGameStore()
const { config, currentRound, currentRoundNumber, timeLabels } = storeToRefs(gameStore)

// 可用的时间标签（未被分配的）
const availableTimeLabels = computed(() => {
  return timeLabels.value.filter((label) => !label.isAssigned)
})

// 计算是否可以提交（所有事件都分配了时间）
const canSubmit = computed(() => {
  if (!currentRound.value) return false
  return currentRound.value.events.every((event) => event.userAssignedDate !== undefined)
})

// 获取事件对应的时间标签
const getAssignedTimeLabel = (eventId: string): TimeLabel | undefined => {
  return timeLabels.value.find((label) => label.assignedToEventId === eventId)
}

// 格式化日期显示
const formatDate = (fuzzyDate: FuzzyDate): string => {
  return fuzzyDate.toString()
}

// 拖拽开始
const onTimeLabelDragStart = (event: DragEvent, timeLabel: TimeLabel) => {
  if (event.dataTransfer) {
    event.dataTransfer.setData('text/plain', timeLabel.id)
  }
}

// 分配时间到事件
const handleAssignTime = (timeLabelId: string, eventId: string) => {
  gameStore.assignTimeToEvent(timeLabelId, eventId)
}

// 移除事件的时间
const handleRemoveTime = (eventId: string) => {
  gameStore.removeTimeFromEvent(eventId)
}
</script>

<style scoped>
.game-playing {
  padding: 16px 0;
}

.game-header {
  text-align: center;
}

.time-labels-section {
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  padding: 16px;
  background-color: #fafafa;
}

.time-labels-pool {
  min-height: 60px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: flex-start;
  align-content: flex-start;
}

.time-labels-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
}

.time-label {
  cursor: move;
  user-select: none;
}

.time-label:hover {
  opacity: 0.8;
}

.events-section {
  flex: 1;
}
</style>
