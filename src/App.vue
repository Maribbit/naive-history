<script setup lang="ts">
import { darkTheme } from 'naive-ui'
import { NConfigProvider, NGlobalStyle, NThemeEditor } from 'naive-ui'
import { ref } from 'vue'
import RouteLayout from './RouteLayout.vue'
import TagPanel from './components/TagPanel.vue'

const isDark = ref(false)
const themeOverrides = {
  Typography: {
    headerMargin3: '0',
    headerMargin4: '0',
  },
}
</script>

<template>
  <n-config-provider :theme="isDark ? darkTheme : null" :theme-overrides="themeOverrides">
    <n-theme-editor>
      <n-global-style />
      <RouteLayout v-model:is-dark="isDark">
        <template #panel-content>
          <TagPanel />
        </template>
      </RouteLayout>
    </n-theme-editor>
  </n-config-provider>
</template>

<style>
.theme-toggle {
  margin-top: auto;
  margin-bottom: 8px;
}
</style>
