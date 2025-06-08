<template>
  <n-drawer
    v-model:show="drawerStore.showEditEventDrawer"
    :default-width="300"
    min-width="300"
    max-width="400"
    placement="left"
    :mask-closable="false"
    :resizable="true"
    :trap-focus="false"
    :block-scroll="false"
    to="#main-content"
  >
    <n-drawer-content
      :title="title"
      :closable="true"
      :footer-style="{ display: 'flex', justifyContent: 'space-between' }"
    >
      <n-form
        :model="formModel"
        size="small"
        label-placement="top"
        label-width="auto"
        require-mark-placement="right-hanging"
      >
      </n-form>
    </n-drawer-content>
  </n-drawer>
</template>

<script lang="ts" setup>
import { useDrawerStore } from '@/stores/drawerStore'
import { computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'

const drawerStore = useDrawerStore()
const { t } = useI18n()
const title = computed(() =>
  drawerStore.editingEvent ? t('event.edit_event') : t('event.add_new_event'),
)

const setupDate = new Date()

const formModel = reactive({
  date: {
    year: setupDate.getFullYear(),
    month: setupDate.getMonth() + 1,
    day: setupDate.getDate(),
  },
  title: {
    zhCN: '',
    enUS: '',
  },
  description: {
    zhCN: '',
    enUS: '',
  },
  participants: [],
  tags: [],
})
</script>
