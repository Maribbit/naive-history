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
  width: 32px;
  flex-shrink: 0;
  border-right: 1px solid;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 8px;
}

.main-content {
  flex: 1;
  overflow: hidden;
}
</style>
