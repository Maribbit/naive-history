<template>
  <div class="content-container" ref="contentContainer">
    <template v-if="page === 'tagPool'">
      <TagPool />
    </template>
    <template v-else-if="page === 'about'">
      <AboutPage />
    </template>
    <template v-else>
      <AboutPage />
    </template>
    <footer>Naive History © 2025</footer>
  </div>
</template>

<script setup lang="ts">
import AboutPage from '@/components/AboutPage.vue'
import TagPool from '@/components/TagPool.vue'

defineProps<{
  page?: 'tagPool' | 'about'
}>()
</script>

<style scoped>
.content-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

footer {
  flex: 0 0 auto;
  text-align: center;
}
</style>
