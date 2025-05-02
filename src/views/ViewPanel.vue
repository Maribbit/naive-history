<template>
  <div class="container">
    <div
      class="topbar"
      :style="{
        borderColor: themeVars.borderColor,
        backgroundColor: themeVars.cardColor,
      }"
    >
      <svg width="8" height="12" xmlns="http://www.w3.org/2000/svg">
        <circle cx="4" cy="6" r="3" :fill="themeVars.textColorBase" />
      </svg>
    </div>
    <div class="content">
      <div
        class="event-list"
        :style="{
          borderColor: themeVars.borderColor,
          backgroundColor: themeVars.cardColor,
        }"
      >
        <div
          class="event-list-header"
          :style="{
            borderColor: themeVars.borderColor,
          }"
        >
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
  flex-direction: column;
  overflow: hidden;
}

.topbar {
  width: 100%;
  flex: 0 0 auto;
  display: flex;
  justify-content: center;
  border-bottom: 1px solid;
}

.content {
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.event-list {
  width: 350px;
  height: 100%;
  margin: 0;
  display: flex;
  flex-direction: column;
  border-width: 0;
  border-style: solid;
  box-shadow: rgba(0, 0, 0, 0.1) 0px 0px 15px;
}

.event-list-header {
  text-align: center;
  padding: 4px 0;
  box-shadow: rgba(0, 0, 0, 0.1) 0px 10px 10px;
  z-index: 100;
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
