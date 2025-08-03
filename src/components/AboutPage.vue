<script setup lang="ts">
import { currentLanguage } from '@/i18n'
import { NScrollbar } from 'naive-ui'
import AboutPageCN from './about/AboutPageCN.vue'
import AboutPageEN from './about/AboutPageEN.vue'
</script>

<template>
  <n-scrollbar>
    <AboutPageCN v-if="currentLanguage === 'zhCN'" />
    <AboutPageEN v-else-if="currentLanguage === 'enUS'" />
  </n-scrollbar>
</template>
