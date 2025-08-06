<template>
  <div class="game-finished">
    <n-space vertical size="large" align="center">
      <!-- 完成庆祝 -->
      <div class="celebration">
        <n-icon size="64" :color="getCelebrationColor()">
          <emoji-events-outlined />
        </n-icon>
        <n-h2>{{ t('game.finished.congratulations') }}</n-h2>
        <n-text>{{ t('game.finished.game_completed') }}</n-text>
      </div>

      <!-- 最终得分 -->
      <div class="final-score">
        <n-statistic
          :label="t('game.finished.final_score')"
          :value="finalScore"
          :precision="1"
          suffix="%"
          style="text-align: center"
        />
        <n-progress
          :percentage="finalScore"
          type="circle"
          :color="getScoreColor(finalScore)"
          :stroke-width="8"
          style="margin: 20px 0"
        />
        <n-text :depth="2">{{ getScoreComment(finalScore) }}</n-text>
      </div>

      <!-- 详细统计 -->
      <div class="detailed-stats">
        <n-h4>{{ t('game.finished.detailed_stats') }}</n-h4>
        <n-descriptions :column="1" size="medium" bordered>
          <n-descriptions-item :label="t('game.finished.total_rounds')">
            {{ gameStats.roundsCompleted }}
          </n-descriptions-item>
          <n-descriptions-item :label="t('game.finished.correct_answers')">
            {{ gameStats.correctAnswers }} / {{ gameStats.totalAnswers }}
          </n-descriptions-item>
          <n-descriptions-item :label="t('game.finished.accuracy')">
            {{
              gameStats.totalAnswers > 0
                ? ((gameStats.correctAnswers / gameStats.totalAnswers) * 100).toFixed(1)
                : 0
            }}%
          </n-descriptions-item>
          <n-descriptions-item :label="t('game.finished.average_score')">
            {{ finalScore.toFixed(1) }}%
          </n-descriptions-item>
        </n-descriptions>
      </div>

      <!-- 轮次得分详情 -->
      <div class="rounds-detail" v-if="completedRounds.length > 0">
        <n-h4>{{ t('game.finished.rounds_breakdown') }}</n-h4>
        <div class="rounds-grid">
          <div v-for="round in completedRounds" :key="round.roundNumber" class="round-item">
            <n-text strong>{{ t('game.finished.round') }} {{ round.roundNumber }}</n-text>
            <n-progress
              :percentage="round.score * 100"
              :color="getScoreColor(round.score * 100)"
              :show-indicator="false"
              style="margin: 4px 0"
            />
            <n-text :depth="3" style="font-size: 12px">
              {{ (round.score * 100).toFixed(0) }}%
            </n-text>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <n-space>
        <n-button size="large" @click="$emit('restart')">
          {{ t('game.finished.play_again') }}
        </n-button>
        <n-button type="primary" size="large" @click="$emit('close')">
          {{ t('game.finished.close') }}
        </n-button>
      </n-space>
    </n-space>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  NSpace,
  NH2,
  NH4,
  NText,
  NStatistic,
  NProgress,
  NIcon,
  NDescriptions,
  NDescriptionsItem,
  NButton,
} from 'naive-ui'
import { EmojiEventsOutlined } from '@vicons/material'
import { useGameStore } from '@/stores/gameStore'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineEmits<{
  restart: []
  close: []
}>()

const gameStore = useGameStore()
const { gameStats, completedRounds } = storeToRefs(gameStore)

const finalScore = computed(() => {
  return gameStats.value.totalScore * 100
})

const getScoreColor = (score: number): string => {
  if (score >= 80) return '#52c41a'
  if (score >= 60) return '#faad14'
  return '#f5222d'
}

const getCelebrationColor = (): string => {
  const score = finalScore.value
  if (score >= 80) return '#ffd700' // Gold
  if (score >= 60) return '#c0c0c0' // Silver
  return '#cd7f32' // Bronze
}

const getScoreComment = (score: number): string => {
  if (score >= 90) return t('game.finished.comment.excellent')
  if (score >= 80) return t('game.finished.comment.great')
  if (score >= 70) return t('game.finished.comment.good')
  if (score >= 60) return t('game.finished.comment.fair')
  return t('game.finished.comment.keep_trying')
}
</script>

<style scoped>
.game-finished {
  padding: 24px 0;
  text-align: center;
}

.celebration {
  padding: 20px;
}

.final-score {
  background-color: #fafafa;
  padding: 24px;
  border-radius: 12px;
  min-width: 280px;
}

.detailed-stats {
  width: 100%;
  max-width: 400px;
}

.rounds-detail {
  width: 100%;
  max-width: 500px;
}

.rounds-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.round-item {
  background-color: #fafafa;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
}

@media (max-width: 768px) {
  .rounds-grid {
    grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
    gap: 12px;
  }

  .final-score {
    min-width: auto;
    width: 100%;
  }
}
</style>
