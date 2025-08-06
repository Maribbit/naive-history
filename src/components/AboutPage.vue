<script setup lang="ts">
import { currentLanguage } from '@/i18n'
import AboutPageCN from './about/AboutPageCN.vue'
import AboutPageEN from './about/AboutPageEN.vue'
</script>

<template>
  <main>
    <AboutPageCN v-if="currentLanguage === 'zhCN'" />
    <AboutPageEN v-else-if="currentLanguage === 'enUS'" />
  </main>
</template>

<style scoped>
main {
  height: 100%;
  min-width: 120px;
  display: flex;
  flex-direction: column;

  justify-content: center;
  padding: 0 8px;
}
</style>
