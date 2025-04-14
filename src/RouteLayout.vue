<template>
  <div class="app-container">
    <n-split
      v-if="isPanelMode && !isNarrowScreen"
      direction="horizontal"
      :max="`300px`"
      :min="`200px`"
      :default-size="`250px`"
      :on-update-size="handleResize"
    >
      <template #1>
        <div
          class="panel"
          :style="{
            borderColor: themeVars.borderColor,
            backgroundColor: themeVars.cardColor,
          }"
        >
          <div class="panel-content">
            <slot name="panel-content"></slot>
          </div>
          <div class="panel-footer">
            <n-button circle size="tiny" @click="togglePanelMode" class="panel-toggle">
              <template #icon>
                <n-icon size="16">
                  <component :is="PanelLeftContract20Filled" />
                </n-icon>
              </template>
            </n-button>
            <n-button circle size="tiny" @click="toggleTheme" class="theme-toggle">
              <template #icon>
                <n-icon size="16">
                  <component :is="isDark ? WeatherSunny16Regular : WeatherMoon16Regular" />
                </n-icon>
              </template>
            </n-button>
          </div>
        </div>
      </template>
      <template #2>
        <div class="main-content-wrapper">
          <div class="main-content">
            <RouterView />
          </div>
        </div>
      </template>
    </n-split>
    <div v-else class="main-layout">
      <div
        v-if="isPanelMode && isNarrowScreen"
        class="panel fullscreen"
        :style="{
          borderColor: themeVars.borderColor,
          backgroundColor: themeVars.cardColor,
        }"
      >
        <div class="panel-content">
          <slot name="panel-content"></slot>
        </div>
        <div class="panel-footer">
          <n-button circle size="tiny" @click="togglePanelMode" class="panel-toggle">
            <template #icon>
              <n-icon size="16">
                <component :is="PanelLeftContract20Filled" />
              </n-icon>
            </template>
          </n-button>
          <n-button circle size="tiny" @click="toggleTheme" class="theme-toggle">
            <template #icon>
              <n-icon size="16">
                <component :is="isDark ? WeatherSunny16Regular : WeatherMoon16Regular" />
              </n-icon>
            </template>
          </n-button>
        </div>
      </div>
      <template v-else>
        <div
          class="sidebar"
          :style="{
            borderColor: themeVars.borderColor,
            backgroundColor: themeVars.cardColor,
          }"
        >
          <div class="sidebar-content">
            <slot name="sidebar-content"></slot>
          </div>
          <div class="sidebar-footer">
            <n-button circle size="tiny" @click="toggleTheme" class="theme-toggle">
              <template #icon>
                <n-icon size="16">
                  <component :is="isDark ? WeatherSunny16Regular : WeatherMoon16Regular" />
                </n-icon>
              </template>
            </n-button>
            <n-button circle size="tiny" @click="togglePanelMode" class="panel-toggle">
              <template #icon>
                <n-icon size="16">
                  <component :is="PanelLeftExpand20Regular" />
                </n-icon>
              </template>
            </n-button>
          </div>
        </div>
        <div class="main-content">
          <RouterView />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useThemeVars } from 'naive-ui'
import { NSplit, NButton, NIcon } from 'naive-ui'
import {
  PanelLeftContract20Filled,
  PanelLeftExpand20Regular,
  WeatherMoon16Regular,
  WeatherSunny16Regular,
} from '@vicons/fluent'
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  isDark: boolean
}>()

const emit = defineEmits<{
  'update:isDark': [value: boolean]
}>()

const themeVars = useThemeVars()
const isPanelMode = ref(false)
const isNarrowScreen = ref(false)

const handleResize = (size: number) => {
  console.log('Panel width:', size)
}

const togglePanelMode = () => {
  isPanelMode.value = !isPanelMode.value
}

const toggleTheme = () => {
  emit('update:isDark', !props.isDark)
}

const checkScreenWidth = () => {
  isNarrowScreen.value = window.innerWidth < 768
}

onMounted(() => {
  checkScreenWidth()
  window.addEventListener('resize', checkScreenWidth)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkScreenWidth)
})
</script>

<style>
html,
body {
  margin: 0;
  padding: 0;
  height: 100vh;
  overflow: hidden;
}

.app-container {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.main-layout {
  height: 100vh;
  width: 100%;
  display: flex;
  overflow: hidden;
}

.main-content-wrapper {
  height: 100vh;
  width: 100%;
  overflow: hidden;
}

.sidebar {
  width: 32px;
  flex-shrink: 0;
  border-right: 1px solid;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.sidebar-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.sidebar-footer {
  padding: 8px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.panel {
  height: 100%;
  border-right: 1px solid;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
}

.panel-content {
  flex: 1;
  overflow: auto;
}

.panel-footer {
  height: 24px;
  padding: 6px;
  border-top: 1px solid;
  border-color: inherit;
  display: flex;
  justify-content: space-between;
}

.panel-toggle,
.theme-toggle {
  margin: 0;
}

.main-content {
  flex: 1;
  height: 100vh;
  overflow: auto;
}

:deep(.n-split-pane-1) {
  overflow: hidden;
}

:deep(.n-split-pane-2) {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

:deep(.n-split-trigger) {
  background-color: var(--n-color);
  border-color: var(--n-border-color);
}
</style>
