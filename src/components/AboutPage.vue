<script setup lang="ts">
import { currentLanguage } from '@/i18n'
import AboutPageCN from './about/AboutPageCN.vue'
import AboutPageEN from './about/AboutPageEN.vue'
</script>

<template>
  <main>
    <header>
      <h1>{{ 'Naive History' }}</h1>
      <h2>
        {{ currentLanguage === 'zhCN' ? '天真历史：事件数据集' : 'Historical Events Collection' }}
      </h2>
    </header>
    <section class="about-section">
      <AboutPageCN v-if="currentLanguage === 'zhCN'" />
      <AboutPageEN v-else-if="currentLanguage === 'enUS'" />
    </section>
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

header h1 {
  color: var(--primary-color, #18a058);
  margin-bottom: 1rem;
}

header h2 {
  color: var(--primary-color, #18a058);
  margin-bottom: 1rem;
}
</style>
