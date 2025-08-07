<template>
  <div class="content-container" ref="contentContainer">
    <div class="page"></div>
    <template v-if="page === 'home'">
      <AboutPage />
    </template>
    <template v-else>
      <TagsPage />
    </template>
    <footer :style="{ backgroundColor: themeVars.cardColor, zIndex: 100 }">
      <span>© 2025 Maribbit</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import AboutPage from '@/components/AboutPage.vue'
import TagsPage from '@/components/TagsPage.vue'
import { useThemeVars } from 'naive-ui'

defineProps<{
  page?: 'home' | 'about'
}>()

const themeVars = useThemeVars()
</script>

<style scoped>
.content-container {
  display: flex;
  flex-direction: column;
  min-width: 100px;
  height: 100%;
}

.page {
  flex: 1; /* 占据剩余空间 */
  display: flex;
  flex-direction: column;
  min-height: 0; /* 允许被压缩 */
}

footer {
  flex: 0 0 auto;
  text-align: center;
}
</style>
