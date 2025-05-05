<template>
  <n-modal v-model:show="showExportModal" :mask-closable="false">
    <n-card
      style="width: 360px"
      :title="t('exportPanel.title')"
      :bordered="false"
      size="huge"
      role="dialog"
      aria-modal="true"
    >
      <div class="export-stats">
        <div class="stats-row">
          <span class="stats-label">{{ t('exportPanel.eventCount') }}:</span>
          <span class="stats-value">{{ eventStore.events.length }}</span>
        </div>
        <div class="stats-row">
          <span class="stats-label">{{ t('exportPanel.peopleCount') }}:</span>
          <span class="stats-value">{{ tagStore.people.length }}</span>
        </div>
        <div class="stats-row">
          <span class="stats-label">{{ t('exportPanel.locationCount') }}:</span>
          <span class="stats-value">{{ tagStore.locations.length }}</span>
        </div>
        <div class="stats-row">
          <span class="stats-label">{{ t('exportPanel.tagCount') }}:</span>
          <span class="stats-value">{{ tagStore.tags.length }}</span>
        </div>
      </div>

      <n-alert
        v-if="exportStatus"
        class="export-alert"
        :type="exportStatus.type"
        closable
        @close="exportStatus = null"
      >
        {{ exportStatus.message }}
      </n-alert>

      <template #footer>
        <div style="display: flex; justify-content: flex-end; gap: 12px">
          <n-button @click="showExportModal = false">{{ t('common.cancel') }}</n-button>
          <n-button type="primary" :loading="isExporting" @click="exportData">
            {{ t('exportPanel.exportButton') }}
          </n-button>
        </div>
      </template>
    </n-card>
  </n-modal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { NModal, NCard, NButton, NAlert } from 'naive-ui'
import { useI18n } from 'vue-i18n'
import { useEventStore } from '@/stores/eventStore'
import { useTagStore } from '@/stores/tagStore'
import { runtimeToSerializedStore, exportToJsonFile } from '@/utils/exporter'

const showExportModal = defineModel('show', { type: Boolean })

const { t } = useI18n()
const eventStore = useEventStore()
const tagStore = useTagStore()
const isExporting = ref(false)

// 导出状态
interface ExportStatus {
  type: 'success' | 'error' | 'info'
  message: string
}

const exportStatus = ref<ExportStatus | null>(null)

// 导出数据
const exportData = async () => {
  try {
    isExporting.value = true

    // 创建序列化数据
    const serializedData = runtimeToSerializedStore(
      eventStore.events,
      tagStore.people,
      tagStore.locations,
      tagStore.tags,
      eventStore.createdAt,
    )

    // 导出到文件
    exportToJsonFile(serializedData)

    // 显示成功消息
    exportStatus.value = {
      type: 'success',
      message: t('exportPanel.exportSuccessMessage'),
    }
  } catch (error) {
    console.error('导出数据失败:', error)

    // 显示错误消息
    exportStatus.value = {
      type: 'error',
      message: t('exportPanel.exportErrorMessage'),
    }
  } finally {
    isExporting.value = false
  }
}
</script>

<style scoped>
.export-stats {
  margin-bottom: 20px;
}

.stats-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px dashed var(--n-border-color);
}

.stats-row:last-child {
  border-bottom: none;
}

.stats-label {
  color: var(--text-color-2);
}

.stats-value {
  font-weight: bold;
}

.export-alert {
  margin-top: 16px;
}
</style>
