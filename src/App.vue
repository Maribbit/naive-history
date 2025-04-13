<script setup lang="ts">
import { darkTheme } from 'naive-ui'
import { NConfigProvider, NGlobalStyle, NButton, NIcon } from 'naive-ui'
import { ref } from 'vue'
import { MoonOutline, SunnyOutline } from '@vicons/ionicons5'
import RouteLayout from './RouteLayout.vue'
import { NThemeEditor } from 'naive-ui'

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
          <n-button circle size="small" @click="isDark = !isDark" class="theme-toggle">
            <template #icon>
              <n-icon>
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
  margin-bottom: 12px;
}

@media (max-width: 768px) {
  .theme-toggle {
    margin: 0;
    margin-left: auto;
    margin-right: 12px;
  }
}
</style>
