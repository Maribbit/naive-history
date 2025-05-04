<script setup lang="ts">
import { darkTheme } from 'naive-ui'
import { NConfigProvider, NGlobalStyle, NThemeEditor } from 'naive-ui'
import { ref } from 'vue'
import RouteLayout from './RouteLayout.vue'

const isDark = ref(false)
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

<style>
.theme-toggle {
  margin-top: auto;
  margin-bottom: 8px;
}
</style>
