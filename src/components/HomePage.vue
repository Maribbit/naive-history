<template>
  <div class="home-container">
    <div class="tag-pool-section">
      <TagPool />
    </div>
    <div class="welcome-section">
      <p class="welcome-description">{{ t('home.drag_tags_hint') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import TagPool from '@/components/TagPool.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<style scoped>
.home-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.tag-pool-section {
  width: 100%;
  overflow: auto;
}

.welcome-section {
  flex: 1; /* 占据剩余空间 */
  display: flex;
  align-items: center; /* 垂直居中 */
  justify-content: center; /* 水平居中 */
  min-height: 0; /* 允许被压缩 */
}

.welcome-description {
  margin: 0;
  text-align: center;
  overflow: hidden; /* 如果空间不足则隐藏 */
  text-overflow: ellipsis; /* 显示省略号 */
}
</style>
