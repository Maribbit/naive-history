<script setup lang="ts">
import { darkTheme } from 'naive-ui'
import { NConfigProvider, NGlobalStyle, NThemeEditor } from 'naive-ui'
import { onMounted } from 'vue'
import RouteLayout from './layouts/RouteLayout.vue'
import MobileWarningModal from './components/MobileWarningModal.vue'
import { useEventStore } from '@/stores/eventStore'
import { useThemeStore } from '@/stores/themeStore'
import { useDeviceStore } from '@/stores/deviceStore'

const eventStore = useEventStore()
const themeStore = useThemeStore()
const deviceStore = useDeviceStore()

onMounted(async () => {
  // 初始化设备检测（只执行一次）
  deviceStore.initializeDevice()

  // 加载事件数据
  await eventStore.loadEvents()
})
const themeOverrides = {
  Typography: {
    headerMargin3: '0',
    headerMargin4: '0',
    headerFontSize4: '14px',
    headerFontSize5: '14px',
    headerFontSize6: '12px',
    headerMargin5: '0',
    headerMargin6: '0',
    pFontSize: '13px',
  },
  Tag: {
    borderRadius: '0',
  },
  Drawer: {
    titleFontSize: '14px',
    headerPadding: '10px',
    bodyPadding: '14px',
    footerPadding: '11px',
  },
  Button: {
    border: 'none',
  },
  Input: {
    borderRadius: '0',
    paddingMedium: '0 6px 0 12px',
  },
}
</script>

<template>
  <n-config-provider
    :theme="themeStore.isDark ? darkTheme : null"
    :theme-overrides="themeOverrides"
  >
    <n-theme-editor>
      <n-global-style />
      <RouteLayout />
      <MobileWarningModal />
    </n-theme-editor>
  </n-config-provider>
</template>

<style>
fieldset {
  padding-top: 22px;
  border-width: 1px;
  margin-bottom: 16px;
  border-style: dashed;
  border-color: var(--n-border-color);
}
</style>
