<script setup lang="ts">
import { currentLanguage } from '@/i18n'
import { NScrollbar, NP } from 'naive-ui'
</script>

<template>
  <n-scrollbar>
    <template v-if="currentLanguage === 'zhCN'">
      <n-p>Naive History 是一个开源的历史事件管理工具，旨在帮助用户记录和管理个人历史事件。</n-p>
    </template>
    <template v-else-if="currentLanguage === 'enUS'">
      <n-p>
        Naive History is an open-source personal history management tool designed to help users
        document and manage their personal historical events.
      </n-p>
    </template>
  </n-scrollbar>
</template>
