<template>
  <div class="app-container">
    <div
      class="sidebar"
      :style="{
        borderColor: themeVars.borderColor,
        backgroundColor: themeVars.cardColor,
      }"
    >
      <slot name="sidebar-content"></slot>
    </div>
    <div class="main-content">
      <RouterView />
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useThemeVars } from 'naive-ui'

const themeVars = useThemeVars()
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
  display: flex;
}

.sidebar {
  width: 40px;
  flex-shrink: 0;
  border-right: 1px solid;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 12px;
}

.main-content {
  flex: 1;
  overflow: hidden;
}

@media (max-width: 768px) {
  .app-container {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    height: 40px;
    flex-direction: row;
    padding-top: 0;
    padding-left: 12px;
    border-right: none;
    border-bottom: 1px solid;
  }
}
</style>
