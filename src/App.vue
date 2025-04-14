<script setup lang="ts">
import { darkTheme } from 'naive-ui'
import { NConfigProvider, NGlobalStyle, NButton, NIcon, NThemeEditor } from 'naive-ui'
import { ref } from 'vue'
import { MoonOutline, SunnyOutline } from '@vicons/ionicons5'
import RouteLayout from './RouteLayout.vue'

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
      <RouteLayout>
        <template #sidebar-content>
          <n-button circle size="tiny" @click="isDark = !isDark" class="theme-toggle">
            <template #icon>
              <n-icon size="16">
                <component :is="isDark ? SunnyOutline : MoonOutline" />
              </n-icon>
            </template>
          </n-button>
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
