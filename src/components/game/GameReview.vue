<template>
  <div class="game-review">
    <n-space vertical size="large">
      <!-- 本轮得分 -->
      <div class="round-score">
        <n-statistic
          :label="t('game.review.round_score')"
          :value="roundScore"
          :precision="1"
          suffix="%"
        />
        <n-progress
          :percentage="roundScore"
          type="circle"
          :color="getScoreColor(roundScore)"
          style="margin-top: 16px"
        />
      </div>

      <!-- 答案回顾 -->
      <div class="answers-review">
        <n-h4>{{ t('game.review.answers_review') }}</n-h4>
        <n-space vertical size="medium">
          <div
            v-for="gameEvent in currentRound?.events"
            :key="gameEvent.id"
            class="answer-item"
            :class="{ correct: gameEvent.isCorrect, incorrect: !gameEvent.isCorrect }"
          >
            <div class="answer-header">
              <n-icon :color="gameEvent.isCorrect ? '#52c41a' : '#f5222d'">
                <check-circle-sharp v-if="gameEvent.isCorrect" />
                <cancel-sharp v-else />
              </n-icon>
              <span class="event-title">{{ getLocalizedText(gameEvent.event.title) }}</span>
            </div>

            <div class="answer-details">
              <div class="dates-comparison">
                <div class="user-answer">
                  <n-text depth="3">{{ t('game.review.your_answer') }}: </n-text>
                  <n-tag :type="gameEvent.isCorrect ? 'success' : 'error'" size="small">
                    {{
                      gameEvent.userAssignedDate
                        ? formatDate(gameEvent.userAssignedDate)
                        : t('game.review.no_answer')
                    }}
                  </n-tag>
                </div>
                <div class="correct-answer">
                  <n-text depth="3">{{ t('game.review.correct_answer') }}: </n-text>
                  <n-tag type="info" size="small">
                    {{ formatDate(gameEvent.event.date) }}
                  </n-tag>
                </div>
              </div>
            </div>
          </div>
        </n-space>
      </div>

      <!-- 整体统计 -->
      <div class="overall-stats" v-if="gameStats">
        <n-h4>{{ t('game.review.overall_progress') }}</n-h4>
        <n-descriptions :column="2" size="small">
          <n-descriptions-item :label="t('game.review.rounds_completed')">
            {{ gameStats.roundsCompleted }} / {{ config.totalRounds }}
          </n-descriptions-item>
          <n-descriptions-item :label="t('game.review.overall_score')">
            {{ (gameStats.totalScore * 100).toFixed(1) }}%
          </n-descriptions-item>
          <n-descriptions-item :label="t('game.review.correct_answers')">
            {{ gameStats.correctAnswers }} / {{ gameStats.totalAnswers }}
          </n-descriptions-item>
          <n-descriptions-item :label="t('game.review.accuracy')">
            {{
              gameStats.totalAnswers > 0
                ? ((gameStats.correctAnswers / gameStats.totalAnswers) * 100).toFixed(1)
                : 0
            }}%
          </n-descriptions-item>
        </n-descriptions>
      </div>

      <!-- 操作按钮 -->
      <n-space justify="end">
        <n-button @click="$emit('cancel')">
          {{ t('game.review.end_game') }}
        </n-button>
        <n-button type="primary" @click="$emit('continue')">
          {{
            currentRoundNumber < config.totalRounds
              ? t('game.review.next_round')
              : t('game.review.finish_game')
          }}
        </n-button>
      </n-space>
    </n-space>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  NSpace,
  NH4,
  NStatistic,
  NProgress,
  NIcon,
  NText,
  NTag,
  NDescriptions,
  NDescriptionsItem,
  NButton,
} from 'naive-ui'
import { CheckCircleSharp, CancelSharp } from '@vicons/material'
import { useGameStore } from '@/stores/gameStore'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { getLocalizedText } from '@/utils/localization'
import { FuzzyDate } from 'fuzzy-date-ts'

const { t } = useI18n()

defineEmits<{
  continue: []
  cancel: []
}>()

const gameStore = useGameStore()
const { config, currentRound, currentRoundNumber, gameStats } = storeToRefs(gameStore)

const roundScore = computed(() => {
  return currentRound.value ? currentRound.value.score * 100 : 0
})

const formatDate = (fuzzyDate: FuzzyDate): string => {
  return fuzzyDate.toString()
}

const getScoreColor = (score: number): string => {
  if (score >= 80) return '#52c41a'
  if (score >= 60) return '#faad14'
  return '#f5222d'
}
</script>

<style scoped>
.game-review {
  padding: 16px 0;
}

.round-score {
  text-align: center;
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
}

.answers-review {
  margin-top: 24px;
}

.answer-item {
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #d9d9d9;
}

.answer-item.correct {
  background-color: #f6ffed;
  border-color: #b7eb8f;
}

.answer-item.incorrect {
  background-color: #fff2f0;
  border-color: #ffccc7;
}

.answer-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.event-title {
  font-weight: 500;
}

.dates-comparison {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-answer,
.correct-answer {
  display: flex;
  align-items: center;
  gap: 8px;
}

.overall-stats {
  background-color: #fafafa;
  padding: 16px;
  border-radius: 8px;
}
</style>
