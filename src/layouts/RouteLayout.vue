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
          <n-button circle @click="toggleLanguage" class="sidebar-btn">
            <template #icon>
              <n-icon>
                <component :is="LanguageOutline" />
              </n-icon>
            </template>
          </n-button>
          <n-button circle @click="toggleTheme" class="sidebar-btn">
            <template #icon>
              <n-icon>
                <component :is="isDark ? WeatherSunny16Regular : WeatherMoon16Regular" />
              </n-icon>
            </template>
          </n-button>
          <n-button v-if="!isPanelMode" circle @click="openTagPanel" class="sidebar-btn">
            <template #icon>
              <n-icon>
                <PanelLeft20Regular />
              </n-icon>
            </template>
          </n-button>
          <n-button v-else circle @click="closePanel" class="sidebar-btn">
            <template #icon>
              <n-icon>
                <PanelLeftContract20Filled />
              </n-icon>
            </template>
          </n-button>
        </div>
        <div class="sidebar-nav">
          <n-button circle @click="openAddTagDrawer" class="sidebar-btn">
            <template #icon>
              <n-icon>
                <BookmarkAdd20Regular />
              </n-icon>
            </template>
          </n-button>
          <n-button circle @click="openAddEventDrawer" class="sidebar-btn">
            <template #icon>
              <n-icon>
                <CalendarAdd20Regular />
              </n-icon>
            </template>
          </n-button>
          <n-button circle @click="showExportModal = true" class="sidebar-btn">
            <template #icon>
              <n-icon>
                <ArrowDownload20Regular />
              </n-icon>
            </template>
          </n-button>
        </div>
      </div>

      <!-- 主要内容区 -->
      <div class="content-wrapper">
        <!-- 使用NSplit控制宽度，避免RouterView重新渲染 -->
        <n-split
          v-model:size="panelSize"
          direction="horizontal"
          :max="0.4"
          :min="0"
          :disabled="!isPanelMode"
          :on-update-size="handleResize"
        >
          <template #resize-trigger>
            <div
              :style="{
                height: '100%',
                backgroundColor: themeVars.borderColor,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: '8px',
                width: '1px',
              }"
            ></div>
          </template>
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
                <KeepAlive>
                  <component :is="currentPanelComponent" @close-panel="closePanel" />
                </KeepAlive>
              </div>
            </div>
          </template>
          <template #2>
            <div class="main-content-container">
              <div class="main-content" id="main-content">
                <RouterView />
                <EditTagDrawer />
                <EditEventDrawer />
              </div>
              <!-- 全局时间轴 -->
              <GlobalTimeline />
            </div>
          </template>
        </n-split>
      </div>
    </div>

    <!-- 导出数据模态框 -->
    <ExportDataModal v-model:show="showExportModal" />
  </div>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useThemeVars } from 'naive-ui'
import { NSplit, NButton, NIcon } from 'naive-ui'
import {
  WeatherMoon16Regular,
  WeatherSunny16Regular,
  PanelLeftContract20Filled,
  PanelLeft20Regular,
  ArrowDownload20Regular,
  BookmarkAdd20Regular,
  CalendarAdd20Regular,
} from '@vicons/fluent'
import { LanguageOutline } from '@vicons/ionicons5'
import { ref, watch, computed, provide } from 'vue'
import { toggleLanguage as toggleI18nLanguage } from '@/i18n'
import EditTagDrawer from '@/drawer/EditTagDrawer.vue'
import EditEventDrawer from '@/drawer/EditEventDrawer.vue'

// 注册所有可能的面板组件
import TagPanel from '@/components/TagPanel.vue'
import ExportDataModal from '@/components/ExportDataModal.vue'
import GlobalTimeline from '@/components/GlobalTimeline.vue'
import { useDrawerStore } from '@/stores/drawerStore'

const props = defineProps<{
  isDark: boolean
}>()

const emit = defineEmits<{
  'update:isDark': [value: boolean]
}>()

const themeVars = useThemeVars()
const isPanelMode = ref(false)
// 面板尺寸比例，当面板关闭时为0，打开时根据屏幕宽度设置
const panelSize = ref<number>(0)
const latestPanelSize = ref<number>(0)
// 当前激活的面板类型
const activePanelType = ref<string | null>(null)
// 导出模态框显示状态
const showExportModal = ref(false)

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
    panelSize.value = latestPanelSize.value > 0 ? latestPanelSize.value : 0.2
  } else {
    panelSize.value = 0
    // 如果关闭面板，清除当前激活的面板类型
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
  latestPanelSize.value = panelSize.value
  isPanelMode.value = false
}

const toggleTheme = () => {
  emit('update:isDark', !props.isDark)
}

const toggleLanguage = () => {
  toggleI18nLanguage()
}

const drawerStore = useDrawerStore()

const openAddTagDrawer = () => {
  drawerStore.openTagDrawer()
}

const openAddEventDrawer = () => {
  drawerStore.openEventDrawer()
}

// 提供面板控制函数给子组件使用
provide('panelControls', {
  closePanel,
  isPanelMode,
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
  display: none;
  /* 隐藏原有的面板控制区域 */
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

.panel-content {
  flex: 1;
  overflow: auto;
}

.main-content-container {
  display: flex;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

.main-content {
  position: relative;
  height: 100%;
  flex: 1;
  overflow: auto;
}

:deep(.n-split-pane-1) {
  overflow: hidden;
}

:deep(.n-split-pane-2) {
  overflow: hidden;
}
</style>
