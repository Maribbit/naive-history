<template>
  <n-modal v-model:show="showModal" :mask-closable="false">
    <n-card
      style="width: 360px"
      :title="t('mobileWarning.title')"
      :bordered="false"
      size="huge"
      role="dialog"
      aria-modal="true"
    >
      <div class="warning-content">
        <p>{{ t('mobileWarning.message') }}</p>
        <p>{{ t('mobileWarning.recommendation') }}</p>
      </div>

      <template #footer>
        <div style="display: flex; justify-content: flex-end; gap: 12px">
          <n-button type="primary" @click="handleConfirm">
            {{ t('common.confirm') }}
          </n-button>
        </div>
      </template>
    </n-card>
  </n-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { NModal, NCard, NButton } from 'naive-ui'
import { useI18n } from 'vue-i18n'
import { useDeviceStore } from '@/stores/deviceStore'

const { t } = useI18n()
const deviceStore = useDeviceStore()
const showModal = ref(false)

const handleConfirm = () => {
  showModal.value = false
}

// 只在设备初始化完成时检查一次
watch(
  () => deviceStore.isInitialized,
  (isInitialized) => {
    if (isInitialized && !deviceStore.isDesktop) {
      showModal.value = true
    }
  },
  { immediate: true },
)
</script>

<style scoped>
.warning-content {
  line-height: 1.6;
}

.warning-content p {
  margin-bottom: 12px;
}

.warning-content p:last-child {
  margin-bottom: 0;
}
</style>
