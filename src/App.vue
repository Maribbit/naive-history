<script setup lang="ts">
import { darkTheme } from 'naive-ui'
import { NConfigProvider, NGlobalStyle, NThemeEditor } from 'naive-ui'
import { onMounted, ref } from 'vue'
import RouteLayout from './layouts/RouteLayout.vue'
import { useEventStore } from '@/stores/eventStore'

const eventStore = useEventStore()

onMounted(async () => {
  await eventStore.loadEvents()
})

const isDark = ref(true)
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
}
</script>

<template>
  <n-config-provider :theme="isDark ? darkTheme : null" :theme-overrides="themeOverrides">
    <n-theme-editor>
      <n-global-style />
      <RouteLayout v-model:is-dark="isDark" />
    </n-theme-editor>
  </n-config-provider>
</template>
