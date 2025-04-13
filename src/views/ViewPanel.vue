<template>
  <div class="container">
    <div class="content">
      <div
        class="event-list"
        :style="{
          borderColor: themeVars.borderColor,
          backgroundColor: themeVars.cardColor,
        }"
      >
        <div class="event-list-header">
          <n-h4>所有事件</n-h4>
        </div>
        <n-scrollbar>
          <div class="event-list-content">
            <n-collapse arrow-placement="right">
              <n-collapse-item
                v-for="event in events"
                :key="event.id"
                :title="getLocalizedText(event.title)"
              >
                <template #header-extra>
                  <n-tag :color="getTagColorObject(event.tags[0])" size="small">
                    {{ event.date.toString() }}
                  </n-tag>
                </template>
                <n-flex vertical>
                  <n-text>{{ getLocalizedText(event.description) }}</n-text>
                  <n-flex>
                    <n-tag
                      v-for="participant in event.participants"
                      :key="participant.id"
                      :color="getTagColorObject(participant)"
                      size="small"
                    >
                      {{ getLocalizedText(participant.name) }}
                    </n-tag>
                  </n-flex>
                  <n-flex>
                    <n-tag
                      v-for="location in event.location"
                      :key="location.id"
                      :color="getTagColorObject(location)"
                      size="small"
                    >
                      {{ getLocalizedText(location.name) }}
                    </n-tag>
                  </n-flex>
                  <n-flex>
                    <n-tag
                      v-for="tag in event.tags"
                      :key="tag.id"
                      :color="getTagColorObject(tag)"
                      size="small"
                    >
                      {{ getLocalizedText(tag.name) }}
                    </n-tag>
                  </n-flex>
                </n-flex>
              </n-collapse-item>
            </n-collapse>
          </div>
        </n-scrollbar>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { loadHistoricalEvents, convertToRuntimeData } from '@/utils/data-loader'
import type { RuntimeEvent } from '@/types/runtime'
import { getLocalizedText } from '@/utils/localization'
import { generateTagColorObject } from '@/utils/color'
import { NFlex, NScrollbar, NCollapse, NCollapseItem, NTag, NText, NH4 } from 'naive-ui'
import { useTheme } from '@/composables/useTheme'

const events = ref<RuntimeEvent[]>([])
const { themeVars } = useTheme()

// 获取标签颜色对象
const getTagColorObject = (item: { color: string } | undefined) => {
  return generateTagColorObject(item?.color)
}

// 加载数据
onMounted(async () => {
  try {
    const store = await loadHistoricalEvents()
    events.value = convertToRuntimeData(store)
  } catch (error) {
    console.error('Failed to load events:', error)
  }
})
</script>

<style scoped>
.container {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.content {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.event-list {
  width: 300px;
  height: 100%;
  margin: 0;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  border-width: 1px;
  border-style: solid;
}

.event-list-header {
  text-align: center;
}

.event-list-content {
  flex: 1;
  overflow: hidden;
  padding: 16px;
}
</style>
