<template>
  <div class="content-container" ref="contentContainer">
    <div class="upper-container" v-if="containerWidth > 200">
      <n-h1>&lt;+-+&gt;</n-h1>
    </div>
    <div class="lower-container">
      <tag-pool />
    </div>
    <footer>Naive History © 2025</footer>
  </div>
</template>

<script setup lang="ts">
import TagPool from '@/components/TagPool.vue'
import { useElementWidth } from '@/composables/useElementSize'
import { NH1 } from 'naive-ui'
import { ref } from 'vue'

const contentContainer = ref<HTMLElement>()
const containerWidth = useElementWidth(contentContainer)
</script>

<style scoped>
.content-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.upper-container {
  flex: 0 2 auto;
  min-height: 0;
  display: flex;
  justify-content: center;
  overflow: hidden;
}

.lower-container {
  flex: 1 1 auto;
  min-height: 0;
}

footer {
  flex: 0 0 auto;
  text-align: center;
}
</style>
