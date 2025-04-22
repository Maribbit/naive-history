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
        <!-- 顶部导航区域 -->
        <div class="sidebar-nav">
          <!-- 标签查询按钮 -->
          <n-button circle size="tiny" @click="openTagPanel" class="sidebar-btn">
            <template #icon>
              <n-icon size="16">
                <BookmarkSearch20Regular />
              </n-icon>
            </template>
          </n-button>

          <!-- 这里可以扩展更多的导航按钮 -->
        </div>

        <!-- 面板收起按钮区域（仅在面板打开时显示） -->
        <div v-if="isPanelMode && activePanelType" class="sidebar-panel-controls">
          <n-button circle size="tiny" @click="closePanel" class="sidebar-btn">
            <template #icon>
              <n-icon size="16">
                <PanelLeftContract20Filled />
              </n-icon>
            </template>
          </n-button>
        </div>

        <!-- 底部工具区域 -->
        <div class="sidebar-footer">
          <!-- 语言切换按钮 -->
          <n-button circle size="tiny" @click="toggleLanguage" class="sidebar-btn">
            <template #icon>
              <n-icon size="16">
                <component :is="LanguageOutline" />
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
        <template v-if="isNarrowScreen && isPanelMode">
          <!-- 移动设备全屏面板 -->
          <div
            class="panel fullscreen"
            :style="{
              borderColor: themeVars.borderColor,
              backgroundColor: themeVars.cardColor,
            }"
          >
            <div class="panel-content">
              <component :is="currentPanelComponent" />
            </div>
          </div>
        </template>
        <template v-else>
          <!-- 使用NSplit控制宽度，避免RouterView重新渲染 -->
          <n-split
            v-model:size="panelSize"
            direction="horizontal"
            :max="0.4"
            :min="0"
            :disabled="!isPanelMode"
            :on-update-size="handleResize"
          >
            <template #1>
              <div
                v-show="isPanelMode"
                class="panel"
                :style="{
                  borderColor: themeVars.borderColor,
                  backgroundColor: themeVars.cardColor,
                  display: isPanelMode ? 'flex' : 'none',
                }"
              >
                <div class="panel-content">
                  <component :is="currentPanelComponent" />
                </div>
              </div>
            </template>
            <template #2>
              <div class="main-content">
                <RouterView />
              </div>
            </template>
          </n-split>
        </template>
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
  WeatherMoon16Regular,
  WeatherSunny16Regular,
  BookmarkSearch20Regular,
} from '@vicons/fluent'
import { LanguageOutline } from '@vicons/ionicons5'
import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import { toggleLanguage as toggleI18nLanguage } from '@/i18n'

// 注册所有可能的面板组件
import TagPanel from './components/TagPanel.vue'

const props = defineProps<{
  isDark: boolean
}>()

const emit = defineEmits<{
  'update:isDark': [value: boolean]
}>()

const themeVars = useThemeVars()
const isPanelMode = ref(false)
const isNarrowScreen = ref(false)
// 面板尺寸比例，当面板关闭时为0，打开时为0.3（约对应250px/屏幕宽度）
const panelSize = ref<number>(0)
// 当前激活的面板类型
const activePanelType = ref<string | null>(null)

// 根据当前激活的面板类型显示对应的组件
const currentPanelComponent = computed(() => {
  switch (activePanelType.value) {
    case 'tag':
      return TagPanel
    // 未来可扩展更多面板类型
    default:
      return null
  }
})

// 监听面板模式变化，更新面板尺寸
watch(isPanelMode, (newValue) => {
  panelSize.value = newValue ? 0.3 : 0
  // 如果关闭面板，清除当前激活的面板类型
  if (!newValue) {
    activePanelType.value = null
  }
})

const handleResize = (size: number) => {
  // 如果用户手动拖动调整了面板大小，更新panelSize
  if (size > 0 && !isPanelMode.value) {
    isPanelMode.value = true
  } else if (size === 0 && isPanelMode.value) {
    isPanelMode.value = false
  }
}

// 打开标签面板
const openTagPanel = () => {
  activePanelType.value = 'tag'
  isPanelMode.value = true
}

// 关闭当前面板
const closePanel = () => {
  isPanelMode.value = false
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

.sidebar-nav {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 0;
  gap: 8px;
}

.sidebar-panel-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4px 0;
  gap: 8px;
}

.sidebar-footer {
  margin-top: auto;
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
  width: 100%;
}

.panel.fullscreen {
  position: fixed;
  top: 0;
  left: 32px; /* 侧边栏宽度 */
  right: 0;
  bottom: 0;
  z-index: 1000;
  width: calc(100% - 32px); /* 确保不会超出屏幕 */
  max-width: 100%;
  overflow: hidden;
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
