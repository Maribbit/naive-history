<template>
  <div class="container">
    <div class="content">
      <div
        class="event-list"
        :style="{
          borderColor: themeVars.borderColor,
          backgroundColor: themeVars.cardColor,
        }"
      >
        <div class="event-list-header">
          <n-h4>{{ t('panel.all_events') }}</n-h4>
        </div>
        <n-scrollbar>
          <div class="event-list-content">
            <n-spin :show="eventStore.isLoading">
              <div class="events-container">
                <event-card v-for="event in eventStore.events" :key="event.id" :event="event" />
              </div>
              <n-empty
                v-if="eventStore.events.length === 0 && !eventStore.isLoading"
                :description="t('panel.no_events')"
              />
              <n-result
                v-if="eventStore.error"
                status="error"
                :title="t('panel.loading_failed')"
                :description="eventStore.error.message"
              />
            </n-spin>
          </div>
        </n-scrollbar>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { NScrollbar, NH4, NSpin, NEmpty, NResult } from 'naive-ui'
import { useTheme } from '@/composables/useTheme'
import { useEventStore } from '@/stores/eventStore'
import EventCard from '@/components/EventCard.vue'
import { useI18n } from 'vue-i18n'

const eventStore = useEventStore()
const { themeVars } = useTheme()
const { t } = useI18n()

// 加载数据
onMounted(async () => {
  await eventStore.loadEvents()
})
</script>

<style scoped>
.container {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.content {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.event-list {
  width: 400px;
  height: 100%;
  margin: 0;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  border-width: 1px;
  border-style: solid;
}

.event-list-header {
  text-align: center;
  padding: 8px 0;
  border-bottom: 1px solid var(--n-border-color);
}

.event-list-content {
  flex: 1;
  overflow: hidden;
  padding: 16px;
}

.events-container {
  display: flex;
  flex-direction: column;
}
</style>
