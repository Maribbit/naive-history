<template>
  <n-config-provider>
    <n-space vertical>
      <n-card title="历史事件列表">
        <n-scrollbar style="max-height: 600px">
          <n-collapse>
            <n-collapse-item
              v-for="event in events"
              :key="event.id"
              :title="getLocalizedText(event.title)"
            >
              <template #header-extra>
                <n-tag :color="getTagColorObject(event.tags[0])" size="small">
                  {{ getLocalizedText(event.tags[0]?.name) }}
                </n-tag>
              </template>
              <n-space vertical>
                <n-text>日期：{{ event.date.toString() }}</n-text>
                <n-text>描述：{{ getLocalizedText(event.description) }}</n-text>
                <n-space>
                  <n-tag
                    v-for="participant in event.participants"
                    :key="participant.id"
                    :color="getTagColorObject(participant)"
                    size="small"
                  >
                    {{ getLocalizedText(participant.name) }}
                  </n-tag>
                </n-space>
                <n-space>
                  <n-tag
                    v-for="location in event.location"
                    :key="location.id"
                    :color="getTagColorObject(location)"
                    size="small"
                  >
                    {{ getLocalizedText(location.name) }}
                  </n-tag>
                </n-space>
                <n-space>
                  <n-tag
                    v-for="tag in event.tags"
                    :key="tag.id"
                    :color="getTagColorObject(tag)"
                    size="small"
                  >
                    {{ getLocalizedText(tag.name) }}
                  </n-tag>
                </n-space>
              </n-space>
            </n-collapse-item>
          </n-collapse>
        </n-scrollbar>
      </n-card>
    </n-space>
  </n-config-provider>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { loadHistoricalEvents, convertToRuntimeData } from '@/utils/data-loader'
import type { RuntimeEvent } from '@/types/runtime'
import { getLocalizedText } from '@/utils/localization'
import { generateTagColorObject } from '@/utils/color'
import {
  NConfigProvider,
  NSpace,
  NCard,
  NScrollbar,
  NCollapse,
  NCollapseItem,
  NTag,
  NText,
} from 'naive-ui'

const events = ref<RuntimeEvent[]>([])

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
.n-card {
  margin: 20px;
}
</style>
