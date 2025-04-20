<template>
  <div class="app-container">
    <div class="main-layout">
      <!-- 始终显示在左侧的侧边栏 -->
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
          <!-- 面板展开/收起按钮 -->
          <n-button circle size="tiny" @click="togglePanelMode" class="sidebar-btn">
            <template #icon>
              <n-icon size="16">
                <component
                  :is="isPanelMode ? PanelLeftContract20Filled : PanelLeftExpand20Regular"
                />
              </n-icon>
            </template>
          </n-button>
          <!-- 语言切换按钮 -->
          <n-button circle size="tiny" @click="toggleLanguage" class="sidebar-btn">
            <template #icon>
              <n-icon size="16">
                <component :is="TextGrammarWand16Regular" />
              </n-icon>
            </template>
          </n-button>
          <!-- 主题切换按钮 -->
          <n-button circle size="tiny" @click="toggleTheme" class="sidebar-btn">
            <template #icon>
              <n-icon size="16">
                <component :is="isDark ? WeatherSunny16Regular : WeatherMoon16Regular" />
              </n-icon>
            </template>
          </n-button>
        </div>
      </div>

      <!-- 主要内容区 -->
      <div class="content-wrapper">
        <!-- 面板模式 -->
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
            </div>
          </template>
          <template #2>
            <div class="main-content">
              <RouterView />
            </div>
          </template>
        </n-split>

        <!-- 移动设备全屏面板 -->
        <div
          v-else-if="isPanelMode && isNarrowScreen"
          class="panel fullscreen"
          :style="{
            borderColor: themeVars.borderColor,
            backgroundColor: themeVars.cardColor,
          }"
        >
          <div class="panel-content">
            <slot name="panel-content"></slot>
          </div>
        </div>

        <!-- 默认视图 -->
        <div v-else class="main-content">
          <RouterView />
        </div>
      </div>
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
  TextGrammarWand16Regular,
} from '@vicons/fluent'
import { ref, onMounted, onUnmounted } from 'vue'
import { toggleLanguage as toggleI18nLanguage } from '@/i18n'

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

const toggleLanguage = () => {
  toggleI18nLanguage()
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
}

.main-layout {
  height: 100%;
  display: flex;
}

.sidebar {
  width: 32px;
  flex-shrink: 0;
  border-right: 1px solid;
  display: flex;
  flex-direction: column;
  z-index: 10;
}

.sidebar-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 8px;
}

.sidebar-footer {
  padding: 8px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.sidebar-btn {
  margin: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.content-wrapper {
  flex: 1;
  display: flex;
  height: 100%;
  overflow: hidden;
}

.panel {
  height: 100%;
  border-right: 1px solid;
  display: flex;
  flex-direction: column;
}

.panel.fullscreen {
  position: fixed;
  top: 0;
  left: 32px; /* 侧边栏宽度 */
  right: 0;
  bottom: 0;
  z-index: 1000;
}

.panel-content {
  flex: 1;
  overflow: auto;
}

.main-content {
  height: 100%;
  width: 100%;
  overflow: auto;
}

:deep(.n-split-pane-1) {
  overflow: hidden;
}

:deep(.n-split-pane-2) {
  overflow: hidden;
}

:deep(.n-split-trigger) {
  background-color: var(--n-color);
  border-color: var(--n-border-color);
}
</style>
