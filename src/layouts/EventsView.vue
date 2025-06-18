<template>
  <div class="container">
    <div class="content">
      <event-list
        :events="events"
        :title="t('panel.all_events')"
        :loading="eventStore.isLoading"
        :error="eventStore.error"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import EventList from './EventList.vue'
import { useI18n } from 'vue-i18n'
import { useEventStore } from '@/stores/eventStore'
import { storeToRefs } from 'pinia'

const eventStore = useEventStore()
const { events } = storeToRefs(eventStore)
const { t } = useI18n()
</script>

<style scoped>
.container {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.content {
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
