<template>
  <n-modal
    v-model:show="showModal"
    :mask-closable="false"
    preset="card"
    style="width: 90%; max-width: 800px"
  >
    <template #header>
      <n-icon><videogame-asset-outlined /></n-icon>
      <span style="margin-left: 8px">{{ t('game.title') }}</span>
    </template>

    <!-- 游戏设置 -->
    <game-settings
      v-if="gameState === GameState.SETTINGS"
      @start="handleGameStart"
      @cancel="handleCancel"
    />

    <!-- 游戏进行中 -->
    <game-playing
      v-else-if="gameState === GameState.PLAYING"
      @submit="handleSubmit"
      @cancel="handleCancel"
    />

    <!-- 答案展示 -->
    <game-review
      v-else-if="gameState === GameState.REVIEW"
      @continue="handleContinue"
      @cancel="handleCancel"
    />

    <!-- 游戏结束 -->
    <game-finished
      v-else-if="gameState === GameState.FINISHED"
      @restart="handleRestart"
      @close="handleClose"
    />
  </n-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { NModal, NIcon } from 'naive-ui'
import { VideogameAssetOutlined } from '@vicons/material'
import { useGameStore } from '@/stores/gameStore'
import { storeToRefs } from 'pinia'
import { GameState, type GameConfig } from '@/types/game'
import type { RuntimeEvent } from '@/types/runtime'
import { useI18n } from 'vue-i18n'

import GameSettings from './GameSettings.vue'
import GamePlaying from './GamePlaying.vue'
import GameReview from './GameReview.vue'
import GameFinished from './GameFinished.vue'

const { t } = useI18n()

const gameStore = useGameStore()
const { gameState } = storeToRefs(gameStore)

const showModal = ref(false)

// 暴露给父组件的方法
const open = (availableEvents?: RuntimeEvent[]) => {
  showModal.value = true
  gameStore.startGame(availableEvents)
}

// 事件处理
const handleGameStart = (config: GameConfig) => {
  gameStore.initializeGame(config)
}

const handleSubmit = () => {
  gameStore.submitRound()
}

const handleContinue = () => {
  gameStore.completeRound()
}

const handleCancel = () => {
  gameStore.resetGame()
  showModal.value = false
}

const handleRestart = () => {
  gameStore.resetGame()
  gameStore.startGame()
}

const handleClose = () => {
  gameStore.resetGame()
  showModal.value = false
}

// 监听游戏状态变化
watch(gameState, (newState) => {
  if (newState === GameState.IDLE) {
    showModal.value = false
  }
})

defineExpose({ open })
</script>

<style scoped>
.n-modal :deep(.n-card-header) {
  display: flex;
  align-items: center;
}
</style>
