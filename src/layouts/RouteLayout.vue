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
          <n-button
            @click="
              () => (isPanelMode && panelPage === 'home' ? closePanel() : openTagPanel('home'))
            "
            text
          >
            <template #icon>
              <n-icon v-if="isPanelMode && panelPage === 'home'">
                <Home20Filled />
              </n-icon>
              <n-icon v-else>
                <Home20Regular />
              </n-icon>
            </template>
          </n-button>
          <n-button
            @click="
              () => (isPanelMode && panelPage === 'tags' ? closePanel() : openTagPanel('tags'))
            "
            text
          >
            <template #icon>
              <n-icon v-if="isPanelMode && panelPage === 'tags'">
                <TagMultiple20Filled />
              </n-icon>
              <n-icon v-else>
                <TagMultiple20Regular />
              </n-icon>
            </template>
          </n-button>
          <n-button v-if="isPanelMode" @click="() => closePanel()" text>
            <template #icon>
              <n-icon>
                <PanelLeftContract20Filled />
              </n-icon>
            </template>
          </n-button>
        </div>
        <div class="sidebar-nav">
          <n-button @click="openAddTagDrawer" text>
            <template #icon>
              <n-icon>
                <BookmarkAdd20Regular />
              </n-icon>
            </template>
          </n-button>
          <n-button @click="openAddEventDrawer" text>
            <template #icon>
              <n-icon>
                <CalendarAdd20Regular />
              </n-icon>
            </template>
          </n-button>
          <n-button @click="showExportModal = true" text>
            <template #icon>
              <n-icon>
                <ArrowDownload20Regular />
              </n-icon>
            </template>
          </n-button>
          <n-button @click="resetLocalStorageModal = true" text>
            <template #icon>
              <n-icon>
                <ArrowReset20Regular />
              </n-icon>
            </template>
          </n-button>
          <n-button @click="toggleLanguage" text>
            <template #icon>
              <n-icon>
                <component :is="LanguageOutline" />
              </n-icon>
            </template>
          </n-button>
          <n-button @click="toggleTheme" text>
            <template #icon>
              <n-icon>
                <component :is="themeStore.isDark ? WeatherSunny16Regular : WeatherMoon16Regular" />
              </n-icon>
            </template>
          </n-button>
        </div>
      </div>

      <!-- 主要内容区 -->
      <div class="content-wrapper">
        <!-- 使用NSplit控制宽度，确保组件正确渲染 -->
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
                  <SidePanel :page="panelPage" />
                </KeepAlive>
              </div>
            </div>
          </template>
          <template #2>
            <div class="main-content-container">
              <div class="main-content" id="main-content">
                <EventsView />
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
    <!-- 重置本地存储模态框 -->
    <ResetLocalStorageModal v-model:show="resetLocalStorageModal" />
  </div>
</template>

<script setup lang="ts">
import { useThemeVars } from 'naive-ui'
import { NSplit, NButton, NIcon } from 'naive-ui'
import {
  WeatherMoon16Regular,
  WeatherSunny16Regular,
  PanelLeftContract20Filled,
  ArrowDownload20Regular,
  BookmarkAdd20Regular,
  CalendarAdd20Regular,
  Home20Regular,
  Home20Filled,
  TagMultiple20Regular,
  TagMultiple20Filled,
  ArrowReset20Regular,
} from '@vicons/fluent'
import { LanguageOutline } from '@vicons/ionicons5'
import { ref, watch, provide } from 'vue'
import { toggleLanguage as toggleI18nLanguage } from '@/i18n'
import EditTagDrawer from '@/drawer/EditTagDrawer.vue'
import EditEventDrawer from '@/drawer/EditEventDrawer.vue'

// 注册所有可能的面板组件
import SidePanel from '@/layouts/SidePanel.vue'
import ExportDataModal from '@/components/ExportDataModal.vue'
import ResetLocalStorageModal from '@/components/ResetLocalStorageModal.vue'
import GlobalTimeline from '@/components/GlobalTimeline.vue'
import EventsView from '@/layouts/EventsView.vue'
import { useDrawerStore } from '@/stores/drawerStore'
import { useThemeStore } from '@/stores/themeStore'
import { useDeviceStore } from '@/stores/deviceStore'

const themeStore = useThemeStore()
const deviceStore = useDeviceStore()

const themeVars = useThemeVars()

const showExportModal = ref(false)

// 根据设备类型设置默认值
const isPanelMode = ref(true)
// 面板尺寸比例，当面板关闭时为0，打开时根据屏幕宽度设置
const panelSize = ref<number>(0.2)
const latestPanelSize = ref<number>(0)
const panelPage = ref<'home' | 'tags' | undefined>('home')
// 重置本地存储模态框显示状态
const resetLocalStorageModal = ref(false)

// 监听面板模式变化，更新面板尺寸
watch(isPanelMode, (newValue) => {
  if (newValue) {
    if (deviceStore.isMobile) {
      panelSize.value = 1
      return
    }
    panelSize.value = latestPanelSize.value > 0 ? latestPanelSize.value : 0.2
  } else {
    panelSize.value = 0
  }
})

watch(
  () => deviceStore.isMobile,
  (isMobile) => {
    if (isMobile) {
      isPanelMode.value = false
    }
  },
)

const handleResize = (size: number) => {
  // 如果用户手动拖动调整了面板大小，更新panelSize
  if (size > 0 && !isPanelMode.value) {
    isPanelMode.value = true
  } else if (size === 0 && isPanelMode.value) {
    isPanelMode.value = false
  }
}

// 打开标签面板
const openTagPanel = (page?: 'home' | 'tags') => {
  isPanelMode.value = true
  panelPage.value = page
}

// 关闭当前面板
const closePanel = () => {
  latestPanelSize.value = panelSize.value
  isPanelMode.value = false
}

const toggleTheme = () => {
  themeStore.toggleTheme()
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
  padding: 10px 0;
  gap: 20px;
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
  padding: 10px 0;
  gap: 20px;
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
