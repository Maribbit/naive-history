<template>
  <div class="container">
    <edit-event-modal :event-id="editingEvent" :tags="[]" v-model:show="showEditEventModal"/>
    <div
      class="topbar"
      :style="{
        borderColor: themeVars.borderColor,
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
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
          borderLeftWidth: '1px',
          borderRightWidth: '1px',
        }"
      >
        <div
          class="event-list-header"
          :style="{
            borderColor: themeVars.borderColor,
            backgroundColor: themeVars.cardColor,
            borderBottomWidth: '1px',
            borderBottomStyle: 'solid',
          }"
        >
          <n-h4>{{ t('panel.all_events') }}</n-h4>
        </div>
        <n-scrollbar>
          <div class="event-list-content">
            <n-spin :show="eventStore.isLoading">
              <div class="events-container">
                <event-rail-card
                  v-for="event in eventStore.events"
                  :key="event.id"
                  :event="event"
                  @click:edit="editEvent"
                />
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
import { NScrollbar, NH4, NSpin, NEmpty, NResult } from 'naive-ui'
import { useThemeVars } from 'naive-ui'
import EventRailCard from '@/components/EventRailCard.vue'
import { useI18n } from 'vue-i18n'
import { useEventStore } from '@/stores/eventStore'
import EditEventModal from '@/modal/EditEventModal.vue'
import { ref } from 'vue'

const editingEvent = ref<string | undefined>(undefined)
const showEditEventModal = ref(false)
const editEvent = (eventId: string) => {
  editingEvent.value = eventId
  showEditEventModal.value = true
}

const eventStore = useEventStore()

const themeVars = useThemeVars()
const { t } = useI18n()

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
}

.event-list-header {
  text-align: center;
  padding: 1px 0;
}

.event-list-content {
  flex: 1;
  overflow: hidden;
  padding: 16px;
}

.events-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
