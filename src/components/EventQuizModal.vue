<template>
  <n-modal v-model:show="showModal" :mask-closable="false" :auto-focus="false">
    <n-card
      class="quiz-card"
      :title="modalTitle"
      :bordered="false"
      size="huge"
      role="dialog"
      aria-modal="true"
    >
      <template v-if="!session">
        <n-empty :description="t('quiz.emptyState')" />
      </template>

      <template v-else>
        <section v-if="session.phase === 'config'" class="quiz-section">
          <n-alert type="info" class="quiz-alert">
            {{ t('quiz.configDescription') }}
          </n-alert>

          <div class="config-summary">
            <n-statistic :value="availableEvents">
              <template #label>{{ t('quiz.availableEvents') }}</template>
            </n-statistic>
          </div>

          <n-form label-placement="left" label-width="auto" class="quiz-form">
            <n-form-item :label="t('quiz.eventsPerRound')">
              <n-input-number
                :value="formConfig.eventsPerRound"
                :min="limits.minEventsPerRound"
                :max="limits.maxEventsPerRound"
                :step="1"
                @update:value="(value) => handleConfigChange('eventsPerRound', value)"
              />
            </n-form-item>
            <n-form-item :label="t('quiz.totalRounds')">
              <n-input-number
                :value="formConfig.totalRounds"
                :min="limits.minRounds"
                :max="limits.maxRounds"
                :step="1"
                @update:value="(value) => handleConfigChange('totalRounds', value)"
              />
            </n-form-item>
            <n-form-item :label="t('quiz.timeLimit')">
              <n-input-number
                :value="formConfig.timeLimitSeconds"
                :min="limits.minTimeLimit"
                :max="limits.maxTimeLimit"
                :step="5"
                @update:value="(value) => handleConfigChange('timeLimitSeconds', value)"
              />
            </n-form-item>
          </n-form>

          <n-space justify="space-between" class="quiz-footer">
            <n-button quaternary @click="handleClose">{{ t('quiz.closeButton') }}</n-button>
            <n-button type="primary" :disabled="!canStart" @click="handleStart">
              {{ t('quiz.startButton') }}
            </n-button>
          </n-space>
        </section>

        <section v-else-if="session.phase === 'playing' && currentRound" class="quiz-section">
          <div class="round-header">
            <div class="round-meta">
              <span class="round-title">
                {{
                  t('quiz.roundTitle', {
                    current: session.currentRoundIndex + 1,
                    total: session.rounds.length,
                  })
                }}
              </span>
              <span class="round-instruction">{{ t('quiz.instructions') }}</span>
            </div>
            <div class="round-stats">
              <n-tag v-if="formattedTimeRemaining" type="info" size="small">
                {{ t('quiz.timeRemaining') }}: {{ formattedTimeRemaining }}
              </n-tag>
              <n-tag type="success" size="small">
                {{ t('quiz.correctRounds') }}: {{ session.metrics.correctRounds }}
              </n-tag>
            </div>
          </div>

          <n-alert v-if="failureMessage" type="warning" class="quiz-alert">
            {{ failureMessage }}
            <template v-if="currentRound.showYears">
              <br />
              {{ t('quiz.showYearsHint') }}
            </template>
          </n-alert>
          <n-alert v-else-if="successMessage" type="success" class="quiz-alert">
            {{ successMessage }}
          </n-alert>

          <div class="round-list">
            <Draggable v-model="draggableEvents" item-key="id" handle=".quiz-drag-handle">
              <template #item="{ element, index }">
                <div class="quiz-event-card">
                  <div class="quiz-event-handle">
                    <n-icon class="quiz-drag-handle">
                      <drag-indicator-sharp />
                    </n-icon>
                    <span class="quiz-event-order">{{ index + 1 }}</span>
                  </div>
                  <div class="quiz-event-body">
                    <div class="quiz-event-text">
                      <h4 class="quiz-event-title">{{ getEventTitle(element) }}</h4>
                      <p class="quiz-event-description">{{ getEventDescription(element) }}</p>
                    </div>
                    <div v-if="currentRound.showYears" class="quiz-event-date">
                      {{ formatDateLabel(element.date) }}
                    </div>
                  </div>
                </div>
              </template>
            </Draggable>
          </div>

          <n-space justify="space-between" align="center" class="quiz-footer" wrap>
            <n-space>
              <n-button quaternary @click="handleClose">{{ t('quiz.closeButton') }}</n-button>
              <n-button tertiary @click="handleRestart">{{ t('quiz.restartButton') }}</n-button>
            </n-space>
            <n-button v-if="isRoundPassed" type="primary" @click="handleNext">
              {{ nextButtonLabel }}
            </n-button>
            <n-button v-else type="primary" :loading="isSubmitting" @click="handleSubmit">
              {{ t('quiz.submitAnswer') }}
            </n-button>
          </n-space>
        </section>

        <section v-else-if="session.phase === 'completed'" class="quiz-section">
          <n-result status="success" :title="t('quiz.completedTitle')">
            <template #default>
              <div class="result-grid">
                <n-statistic :value="scorePercent" suffix="%">
                  <template #label>{{ t('quiz.finalScore') }}</template>
                </n-statistic>
                <n-statistic :value="accuracyPercent" suffix="%">
                  <template #label>{{ t('quiz.accuracy') }}</template>
                </n-statistic>
                <n-statistic :value="session.metrics.correctRounds">
                  <template #label>{{ t('quiz.correctRounds') }}</template>
                </n-statistic>
                <n-statistic :value="session.metrics.failedAttempts">
                  <template #label>{{ t('quiz.failedAttempts') }}</template>
                </n-statistic>
                <n-statistic :value="formattedTotalTime">
                  <template #label>{{ t('quiz.timeUsed') }}</template>
                </n-statistic>
              </div>
            </template>
          </n-result>

          <n-space justify="space-between" class="quiz-footer">
            <n-button quaternary @click="handleClose">{{ t('quiz.closeButton') }}</n-button>
            <n-button type="primary" @click="handleRestart">
              {{ t('quiz.playAgain') }}
            </n-button>
          </n-space>
        </section>
      </template>
    </n-card>
  </n-modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import {
  NModal,
  NCard,
  NButton,
  NAlert,
  NForm,
  NFormItem,
  NInputNumber,
  NStatistic,
  NTag,
  NSpace,
  NEmpty,
  NResult,
  NIcon,
} from 'naive-ui'
import Draggable from 'vuedraggable'
import type { RuntimeEvent } from '@/types/runtime'
import type { QuizConfig, QuizEventSnapshot } from '@/types/quiz'
import { FuzzyDate } from 'fuzzy-date-ts'
import type { FuzzyDateOptions } from 'fuzzy-date-ts'
import { QUIZ_LIMITS as limits, DEFAULT_QUIZ_CONFIG } from '@/utils/quiz'
import { getLocalizedText } from '@/utils/localization'
import { useQuizStore } from '@/stores/quizStore'
import { DragIndicatorSharp } from '@vicons/material'

interface Props {
  railId: string
  events: RuntimeEvent[]
}

const props = defineProps<Props>()
const showModal = defineModel('show', { type: Boolean, default: false })

const quizStore = useQuizStore()
const { activeRailId, activeTimeRemaining } = storeToRefs(quizStore)
const { t } = useI18n()

watch(
  () => props.events,
  (events) => {
    quizStore.syncSessionEvents(props.railId, events)
  },
  { immediate: true },
)

watch(
  () => showModal.value,
  (visible) => {
    if (visible) {
      quizStore.prepareSession(props.railId, props.events)
    } else if (activeRailId.value === props.railId) {
      quizStore.setActiveRail(null)
    }
  },
)

const session = computed(() => quizStore.getSessionByRail(props.railId))

const formConfig = reactive<QuizConfig>({ ...DEFAULT_QUIZ_CONFIG })

watch(
  () => session.value?.config,
  (config) => {
    if (!config) return
    formConfig.eventsPerRound = config.eventsPerRound
    formConfig.totalRounds = config.totalRounds
    formConfig.timeLimitSeconds = config.timeLimitSeconds
  },
  { immediate: true },
)

const availableEvents = computed(() => Object.keys(session.value?.eventSnapshots ?? {}).length)

const canStart = computed(() => {
  if (availableEvents.value === 0) return false
  return availableEvents.value >= formConfig.eventsPerRound
})

const currentRound = computed(() => {
  const currentSession = session.value
  if (!currentSession || currentSession.phase !== 'playing') return null
  return currentSession.rounds[currentSession.currentRoundIndex] ?? null
})

const draggableEvents = ref<QuizEventSnapshot[]>([])

watch(
  () => currentRound.value?.id,
  () => {
    const round = currentRound.value
    if (!round) {
      draggableEvents.value = []
      return
    }
    draggableEvents.value = round.shuffledEventIds
      .map((id) => round.events.find((event) => event.id === id) || null)
      .filter((event): event is QuizEventSnapshot => !!event)
  },
  { immediate: true },
)

const { failureMessage, formattedTimeRemaining } = (() => {
  const lastFailure = computed(() => {
    const round = currentRound.value
    if (!round || round.failures.length === 0) return null
    return round.failures[round.failures.length - 1]
  })

  const failureMessageComputed = computed(() => {
    if (currentRound.value?.status === 'passed') return null
    const reason = lastFailure.value
    if (!reason) return null
    if (reason === 'timeout') return t('quiz.feedback.timeout')
    return t('quiz.feedback.incorrect')
  })

  const timeRemainingMs = computed(() => {
    if (activeRailId.value === props.railId) {
      return activeTimeRemaining.value
    }
    const round = currentRound.value
    if (!round || !round.deadline) return null
    return Math.max(0, round.deadline - Date.now())
  })

  const formattedTime = computed(() => {
    const value = timeRemainingMs.value
    if (value == null) return null
    const seconds = Math.max(0, Math.floor(value / 1000))
    const minutes = Math.floor(seconds / 60)
    const remainder = seconds % 60
    return `${minutes}:${remainder.toString().padStart(2, '0')}`
  })

  return { failureMessage: failureMessageComputed, formattedTimeRemaining: formattedTime }
})()

const isRoundPassed = computed(() => currentRound.value?.status === 'passed')

const isLastRound = computed(() => {
  const currentSession = session.value
  if (!currentSession || currentSession.rounds.length === 0) return false
  return currentSession.currentRoundIndex >= currentSession.rounds.length - 1
})

const lastRoundDuration = computed(() => {
  const round = currentRound.value
  if (!round || round.status !== 'passed') return null
  if (round.startedAt == null || round.completedAt == null) return null
  return Math.max(0, round.completedAt - round.startedAt)
})

const successMessage = computed(() => {
  if (!isRoundPassed.value) return null
  if (lastRoundDuration.value != null) {
    return t('quiz.feedback.correctWithTime', { time: formatDuration(lastRoundDuration.value) })
  }
  return t('quiz.feedback.correctNoTime')
})

const nextButtonLabel = computed(() => {
  return isLastRound.value ? t('quiz.viewResultsButton') : t('quiz.nextRoundButton')
})

const scorePercent = computed(() => {
  const currentSession = session.value
  if (!currentSession || currentSession.metrics.totalRounds === 0) return 0
  return Math.round(
    (currentSession.metrics.correctRounds / currentSession.metrics.totalRounds) * 100,
  )
})

const accuracyPercent = computed(() => {
  const currentSession = session.value
  if (!currentSession) return 0
  const denominator = currentSession.metrics.correctRounds + currentSession.metrics.failedAttempts
  if (denominator === 0) return 100
  return Math.round((currentSession.metrics.correctRounds / denominator) * 100)
})

const formattedTotalTime = computed(() => {
  const currentSession = session.value
  if (!currentSession) return '0:00'
  return formatDuration(currentSession.metrics.totalTimeMs)
})

const modalTitle = computed(() => {
  const currentSession = session.value
  if (!currentSession) return t('quiz.title')
  return t('quiz.titleWithStatus', { status: t(`quiz.status.${currentSession.phase}`) })
})

const isSubmitting = ref(false)

const handleConfigChange = (key: keyof QuizConfig, value: number | null) => {
  if (value == null) return
  formConfig[key] = value
  quizStore.updateConfig(props.railId, { [key]: value } as Partial<QuizConfig>)
}

const handleStart = () => {
  if (!canStart.value) return
  quizStore.startGame(props.railId)
}

const handleRestart = () => {
  quizStore.restartSession(props.railId)
  quizStore.syncSessionEvents(props.railId, props.events)
}

const handleSubmit = async () => {
  if (!currentRound.value || isSubmitting.value) return
  isSubmitting.value = true
  try {
    const orderedIds = draggableEvents.value.map((event) => event.id)
    quizStore.submitRound({ railId: props.railId, orderedIds })
  } finally {
    isSubmitting.value = false
  }
}

const handleClose = () => {
  showModal.value = false
}

const handleNext = () => {
  quizStore.advanceRound(props.railId)
}

const getEventTitle = (event: QuizEventSnapshot) => {
  return getLocalizedText(event.title, t('quiz.untitledEvent'))
}

const getEventDescription = (event: QuizEventSnapshot) => {
  return getLocalizedText(event.description, '')
}

const formatDateLabel = (date: FuzzyDateOptions) => {
  return new FuzzyDate(date).toString()
}

const formatDuration = (ms: number) => {
  if (!ms || ms <= 0) return '0:00'
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.quiz-card {
  width: 720px;
  max-width: calc(100vw - 32px);
}

.quiz-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.quiz-alert {
  margin-bottom: 8px;
}

.config-summary {
  display: flex;
  justify-content: flex-start;
  gap: 24px;
}

.quiz-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px 24px;
}

.quiz-footer {
  margin-top: 12px;
}

.round-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.round-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.round-title {
  font-weight: 600;
  font-size: 18px;
}

.round-instruction {
  font-size: 13px;
  color: var(--n-text-color-2);
}

.round-stats {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.round-list {
  max-height: 420px;
  overflow-y: auto;
  padding: 4px;
  border: 1px dashed var(--n-border-color);
  border-radius: 8px;
}

.quiz-event-card {
  display: flex;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: var(--n-card-color);
  border: 1px solid var(--n-border-color);
  margin-bottom: 8px;
  align-items: flex-start;
}

.quiz-event-card:last-child {
  margin-bottom: 0;
}

.quiz-event-handle {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 40px;
}

.quiz-drag-handle {
  cursor: grab;
  font-size: 20px;
  color: var(--n-text-color-2);
}

.quiz-drag-handle:active {
  cursor: grabbing;
}

.quiz-event-order {
  font-weight: 600;
  min-width: 16px;
  text-align: right;
}

.quiz-event-body {
  flex: 1;
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.quiz-event-text {
  flex: 1;
}

.quiz-event-title {
  margin: 0 0 4px 0;
  font-size: 16px;
}

.quiz-event-description {
  margin: 0;
  color: var(--n-text-color-2);
  font-size: 13px;
}

.quiz-event-date {
  min-width: 80px;
  text-align: right;
  font-weight: 600;
  color: var(--n-primary-color);
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
  margin-top: 12px;
}
</style>
