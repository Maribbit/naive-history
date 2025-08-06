<template>
  <div class="game-settings">
    <n-space vertical size="large">
      <div>
        <n-h3>{{ t('game.settings.title') }}</n-h3>
        <n-p>{{ t('game.settings.description') }}</n-p>
      </div>

      <n-form :model="formData" :rules="rules" ref="formRef">
        <n-form-item :label="t('game.settings.events_per_round')" path="eventsPerRound">
          <n-input-number
            v-model:value="formData.eventsPerRound"
            :min="3"
            :max="Math.min(7, totalEvents)"
            style="width: 100%"
          />
          <template #feedback>
            {{
              t('game.settings.events_per_round_hint', { min: 3, max: Math.min(7, totalEvents) })
            }}
          </template>
        </n-form-item>

        <n-form-item :label="t('game.settings.total_rounds')" path="totalRounds">
          <n-input-number
            v-model:value="formData.totalRounds"
            :min="5"
            :max="20"
            style="width: 100%"
          />
          <template #feedback>
            {{ t('game.settings.total_rounds_hint') }}
          </template>
        </n-form-item>
      </n-form>

      <n-space justify="end">
        <n-button @click="$emit('cancel')">
          {{ t('common.cancel') }}
        </n-button>
        <n-button type="primary" @click="handleStart">
          {{ t('game.settings.start_game') }}
        </n-button>
      </n-space>
    </n-space>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { NSpace, NH3, NP, NForm, NFormItem, NInputNumber, NButton, type FormInst } from 'naive-ui'
import { useGameStore } from '@/stores/gameStore'
import { useI18n } from 'vue-i18n'
import type { GameConfig } from '@/types/game'
import { GameEngine } from '@/utils/game-engine'

const { t } = useI18n()

const emit = defineEmits<{
  start: [config: GameConfig]
  cancel: []
}>()

const gameStore = useGameStore()
const totalEvents = gameStore.gameEvents.length

const formRef = ref<FormInst>()

const formData = reactive({
  eventsPerRound: Math.min(5, totalEvents),
  totalRounds: 10,
})

const rules = {
  eventsPerRound: [
    {
      required: true,
      type: 'number' as const,
      min: 3,
      max: Math.min(7, totalEvents),
      message: t('game.settings.events_per_round_hint', { min: 3, max: Math.min(7, totalEvents) }),
      trigger: ['blur', 'change'],
    },
  ],
  totalRounds: [
    {
      required: true,
      type: 'number' as const,
      min: 5,
      max: 20,
      message: t('game.settings.total_rounds_hint'),
      trigger: ['blur', 'change'],
    },
  ],
}

const handleStart = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    const validation = GameEngine.validateGameConfig(
      formData.eventsPerRound,
      formData.totalRounds,
      totalEvents,
    )

    if (!validation.valid) {
      console.error('Game config validation failed:', validation.errors)
      return
    }

    emit('start', {
      eventsPerRound: formData.eventsPerRound,
      totalRounds: formData.totalRounds,
    })
  } catch (error) {
    console.error('Form validation failed:', error)
  }
}
</script>

<style scoped>
.game-settings {
  padding: 16px 0;
}
</style>
