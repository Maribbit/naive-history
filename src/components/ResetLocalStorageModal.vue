<template>
  <n-modal v-model:show="showResetModal" :mask-closable="false">
    <n-card
      style="width: 420px"
      :title="t('resetPanel.title')"
      :bordered="false"
      size="huge"
      role="dialog"
      aria-modal="true"
    >
      <div class="reset-warning">
        <n-alert type="warning" :bordered="false">
          {{ t('resetPanel.warningMessage') }}
        </n-alert>
      </div>

      <div class="reset-stats">
        <div class="stats-section">
          <h4 class="section-title">{{ t('resetPanel.dataToReset') }}</h4>
          <div class="stats-row">
            <span class="stats-label">{{ t('resetPanel.railData') }}:</span>
            <span class="stats-value"
              >{{ railStore.rails.length }} {{ t('resetPanel.rails') }}</span
            >
          </div>
          <div class="stats-row">
            <span class="stats-label">{{ t('resetPanel.themeSettings') }}:</span>
            <span class="stats-value">{{
              t(themeStore.isDark ? 'resetPanel.darkTheme' : 'resetPanel.lightTheme')
            }}</span>
          </div>
          <div class="stats-row">
            <span class="stats-label">{{ t('resetPanel.languageSettings') }}:</span>
            <span class="stats-value">{{
              t(currentLanguage === 'zhCN' ? 'resetPanel.chinese' : 'resetPanel.english')
            }}</span>
          </div>
        </div>
      </div>

      <n-alert
        v-if="resetStatus"
        class="reset-alert"
        :type="resetStatus.type"
        closable
        @close="resetStatus = null"
      >
        {{ resetStatus.message }}
      </n-alert>

      <template #footer>
        <div style="display: flex; justify-content: flex-end; gap: 12px">
          <n-button @click="showResetModal = false">{{ t('common.cancel') }}</n-button>
          <n-button type="error" :loading="isResetting" @click="confirmReset">
            {{ t('resetPanel.resetButton') }}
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
import { useRailStore } from '@/stores/railStore'
import { useThemeStore } from '@/stores/themeStore'
import { currentLanguage } from '@/i18n'
import { resetLocalStorageData } from '@/utils/local-storage-manager'

const showResetModal = defineModel('show', { type: Boolean })

const { t } = useI18n()
const railStore = useRailStore()
const themeStore = useThemeStore()
const isResetting = ref(false)

// 重置状态
interface ResetStatus {
  type: 'success' | 'error' | 'info'
  message: string
}

const resetStatus = ref<ResetStatus | null>(null)

// 重置本地存储数据
const confirmReset = async () => {
  try {
    isResetting.value = true

    // 首先重置各个store的状态
    railStore.resetRails()
    themeStore.setTheme('light') // 重置为浅色主题

    // 然后执行完整的localStorage清理
    await resetLocalStorageData()

    // 显示成功消息
    resetStatus.value = {
      type: 'success',
      message: t('resetPanel.resetSuccessMessage'),
    }

    // 1.5秒后自动关闭模态框并刷新页面
    setTimeout(() => {
      showResetModal.value = false
      // 刷新页面以确保所有状态重置
      window.location.reload()
    }, 1500)
  } catch (error) {
    console.error('重置本地存储失败:', error)

    // 显示错误消息
    resetStatus.value = {
      type: 'error',
      message: t('resetPanel.resetErrorMessage'),
    }
  } finally {
    isResetting.value = false
  }
}
</script>

<style scoped>
.reset-warning {
  margin-bottom: 20px;
}

.reset-stats {
  margin-bottom: 20px;
}

.stats-section {
  margin-bottom: 16px;
}

.section-title {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--n-text-color-1);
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
  color: var(--n-text-color-2);
}

.stats-value {
  font-weight: bold;
  color: var(--n-text-color-1);
}

.reset-alert {
  margin-top: 16px;
}
</style>
