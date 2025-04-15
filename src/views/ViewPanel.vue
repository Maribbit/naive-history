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
            <n-spin :show="eventStore.isLoading">
              <n-collapse arrow-placement="right">
                <n-collapse-item
                  v-for="event in eventStore.events"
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
              <n-empty
                v-if="eventStore.events.length === 0 && !eventStore.isLoading"
                description="暂无事件数据"
              />
              <n-result
                v-if="eventStore.error"
                status="error"
                title="加载失败"
                :description="eventStore.error.message"
              />
            </n-spin>
          </div>
        </n-scrollbar>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { getLocalizedText } from '@/utils/localization'
import { generateTagColorObject } from '@/utils/color'
import {
  NFlex,
  NScrollbar,
  NCollapse,
  NCollapseItem,
  NTag,
  NText,
  NH4,
  NSpin,
  NEmpty,
  NResult,
} from 'naive-ui'
import { useTheme } from '@/composables/useTheme'
import { useEventStore } from '@/stores/eventStore'

const eventStore = useEventStore()
const { themeVars } = useTheme()

// 获取标签颜色对象
const getTagColorObject = (item: { color: string } | undefined) => {
  return generateTagColorObject(item?.color)
}

// 加载数据
onMounted(async () => {
  await eventStore.loadEvents()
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
