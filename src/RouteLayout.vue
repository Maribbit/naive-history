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
        <div class="sidebar-utils">
          <!-- 语言切换按钮 -->
          <n-button circle size="small" @click="toggleLanguage" class="sidebar-btn">
            <template #icon>
              <n-icon size="16">
                <component :is="LanguageOutline" />
              </n-icon>
            </template>
          </n-button>
          <!-- 主题切换按钮 -->
          <n-button circle size="small" @click="toggleTheme" class="sidebar-btn">
            <template #icon>
              <n-icon size="16">
                <component :is="isDark ? WeatherSunny16Regular : WeatherMoon16Regular" />
              </n-icon>
            </template>
          </n-button>
        </div>
        <div class="sidebar-nav">
          <!-- 添加标签按钮 -->
          <n-button
            circle
            size="small"
            v-if="isTagPanelActive()"
            @click="openAddTagModal"
            class="panel-control-btn"
          >
            <template #icon>
              <n-icon size="16">
                <BookmarkAdd20Regular />
              </n-icon>
            </template>
          </n-button>
          <!-- 标签查询按钮 -->
          <n-button
            v-if="!isPanelMode"
            circle
            size="small"
            @click="openTagPanel"
            class="sidebar-btn"
          >
            <template #icon>
              <n-icon size="16">
                <PanelLeft20Regular />
              </n-icon>
            </template>
          </n-button>
          <n-button v-else circle size="small" @click="closePanel" class="sidebar-btn">
            <template #icon>
              <n-icon size="16">
                <PanelLeftContract20Filled />
              </n-icon>
            </template>
          </n-button>

          <!-- 这里可以扩展更多的导航按钮 -->
        </div>
      </div>

      <!-- 主要内容区 -->
      <AddTagModal v-model:show="showAddTagModal" />
      <div class="content-wrapper">
        <!-- 使用NSplit控制宽度，避免RouterView重新渲染 -->
        <n-split
          v-model:size="panelSize"
          direction="horizontal"
          :max="isNarrowScreen ? 1 : 0.4"
          :min="0"
          :disabled="!isPanelMode"
          :on-update-size="handleResize"
        >
          <template #1>
            <div
              v-show="isPanelMode"
              class="panel"
              :class="{ fullscreen: isNarrowScreen && isPanelMode }"
              :style="{
                borderColor: themeVars.borderColor,
                backgroundColor: themeVars.cardColor,
                display: isPanelMode ? 'flex' : 'none',
              }"
            >
              <div class="panel-content">
                <KeepAlive>
                  <component :is="currentPanelComponent" @close-panel="closePanel" />
                </KeepAlive>
              </div>
            </div>
          </template>
          <template #2>
            <div class="main-content">
              <RouterView />
            </div>
          </template>
        </n-split>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useThemeVars } from 'naive-ui'
import { NSplit, NButton, NIcon } from 'naive-ui'
import {
  WeatherMoon16Regular,
  WeatherSunny16Regular,
  BookmarkAdd20Regular,
  PanelLeftContract20Filled,
  PanelLeft20Regular,
} from '@vicons/fluent'
import { LanguageOutline } from '@vicons/ionicons5'
import { ref, watch, onMounted, onUnmounted, computed, provide } from 'vue'
import { toggleLanguage as toggleI18nLanguage } from '@/i18n'

// 注册所有可能的面板组件
import TagPanel from './components/TagPanel.vue'
import AddTagModal from './components/AddTagModal.vue'

const props = defineProps<{
  isDark: boolean
}>()

const emit = defineEmits<{
  'update:isDark': [value: boolean]
}>()

const themeVars = useThemeVars()
const isPanelMode = ref(false)
const isNarrowScreen = ref(false)
// 面板尺寸比例，当面板关闭时为0，打开时根据屏幕宽度设置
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
  if (newValue) {
    // 在窄屏模式下，面板占据全屏
    panelSize.value = isNarrowScreen.value ? 1 : 0.3
  } else {
    panelSize.value = 0
    // 如果关闭面板，清除当前激活的面板类型
    activePanelType.value = null
  }
})

// 监听屏幕宽度变化，更新panelSize
watch(isNarrowScreen, (newValue) => {
  if (isPanelMode.value) {
    // 如果面板已打开，则根据屏幕宽度调整面板大小
    panelSize.value = newValue ? 1 : 0.3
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

const isTagPanelActive = () => {
  return activePanelType.value === 'tag' && isPanelMode.value === true
}

// 关闭当前面板
const closePanel = () => {
  isPanelMode.value = false
}

const showAddTagModal = ref<boolean>(false)

const openAddTagModal = () => {
  showAddTagModal.value = true
}

const toggleTheme = () => {
  emit('update:isDark', !props.isDark)
}

const toggleLanguage = () => {
  toggleI18nLanguage()
}

const checkScreenWidth = () => {
  isNarrowScreen.value = window.innerWidth < 500
}

// 提供面板控制函数给子组件使用
provide('panelControls', {
  closePanel,
  isPanelMode,
})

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
  height: 100svh;
  overflow: hidden;
}

.app-container {
  height: 100svh;
}

.main-layout {
  height: 100%;
  display: flex;
}

.sidebar {
  width: 32px;
  flex-shrink: 0;
  border-right: 1px solid;
  padding: 3px 1px 3px 2px;
  display: flex;
  flex-direction: column;
  z-index: 10;
}

.sidebar-utils {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2px 0;
  gap: 4px;
}

.sidebar-panel-controls {
  display: none; /* 隐藏原有的面板控制区域 */
}

.sidebar-nav {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2px 0;
  gap: 4px;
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
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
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
</style>
