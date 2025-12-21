<template>
  <n-drawer
    v-model:show="drawerStore.showEditEventDrawer"
    :default-width="300"
    :min-width="300"
    :max-width="400"
    placement="left"
    :mask-closable="false"
    :resizable="true"
    :trap-focus="false"
    :block-scroll="false"
    :show-mask="false"
    @dragover.prevent
    @drop="onTagDropped"
    to="#main-content"
  >
    <n-drawer-content
      :title="title"
      :closable="true"
      :footer-style="{ display: 'flex', justifyContent: 'space-between' }"
    >
      <n-form
        :model="formModel"
        size="small"
        label-placement="top"
        label-width="auto"
        require-mark-placement="right-hanging"
      >
        <n-form-item :label="t('event.date')" path="title">
          <n-input-number
            v-model:value="formModel.date.year"
            :placeholder="t('common.year')"
            :min="-10000"
            :max="9999"
            :show-button="false"
            :style="{ 'flex-grow': 1 }"
          />
          <span :style="{ margin: '0 4px' }">-</span>
          <n-input-number
            v-model:value="formModel.date.month"
            :placeholder="t('common.month')"
            :min="1"
            :max="12"
            :show-button="false"
            :style="{ 'flex-shrink': 1.5 }"
          />
          <span :style="{ margin: '0 4px' }">-</span>
          <n-input-number
            v-model:value="formModel.date.day"
            :placeholder="t('common.day')"
            :min="1"
            :max="31"
            :show-button="false"
            :style="{ 'flex-shrink': 1.5 }"
          />
        </n-form-item>
        <fieldset>
          <legend>中文</legend>
          <n-form-item label="标题" path="title.zhCN" :show-label="false">
            <n-input v-model:value="formModel.title.zhCN" placeholder="标题" />
          </n-form-item>
          <n-form-item label="描述" path="description.zhCN" :show-label="false">
            <n-input
              v-model:value="formModel.description.zhCN"
              placeholder="描述"
              type="textarea"
              :autosize="{ minRows: 3 }"
            />
          </n-form-item>
        </fieldset>
        <fieldset>
          <legend>English</legend>
          <n-form-item label="Title" path="title.enUS" :show-label="false">
            <n-input v-model:value="formModel.title.enUS" placeholder="Title" />
          </n-form-item>
          <n-form-item label="Description" path="description.enUS" :show-label="false">
            <n-input
              v-model:value="formModel.description.enUS"
              placeholder="Description"
              type="textarea"
              :autosize="{ minRows: 3 }"
            />
          </n-form-item>
        </fieldset>
        <fieldset
          class="tag-pool"
          @mouseenter="() => (hoveringTagPool = true)"
          @mouseleave="() => (hoveringTagPool = false)"
        >
          <legend>{{ t('event.tags') }}</legend>
          <icon-tag
            v-for="tag in formModel.tags"
            :key="tag.id"
            :tag="tag"
            :show-close-icon="hoveringTagPool"
            @close="formModel.tags = formModel.tags.filter((t) => t.id !== tag.id)"
          />
        </fieldset>
      </n-form>
      <template #footer>
        <div style="display: flex; justify-content: space-between; width: 100%">
          <div>
            <n-popconfirm v-if="drawerStore.editingEvent" @positive-click="handleDelete">
              <template #trigger>
                <n-button text type="error">{{ t('common.delete') }}</n-button>
              </template>
              {{ t('event.delete_confirm_message') }}
            </n-popconfirm>
          </div>
          <div style="display: flex; gap: 8px">
            <n-button text @click="handleCancel">{{ t('common.cancel') }}</n-button>
            <n-button text @click="resetForm">{{ t('common.reset') }}</n-button>
            <n-button text @click="handleConfirm">{{ t('common.confirm') }}</n-button>
          </div>
        </div>
      </template>
    </n-drawer-content>
  </n-drawer>
</template>

<script lang="ts" setup>
import {
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NInputNumber,
  NButton,
  NInput,
  NPopconfirm,
} from 'naive-ui'
import { useDrawerStore } from '@/stores/drawerStore'
import { computed, reactive, ref, toRaw, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { v4 as uuidv4 } from 'uuid'
import { useDragTagStore } from '@/stores/dragTagStore'
import type { RuntimeTag } from '@/types/runtime'
import IconTag from '@/components/IconTag.vue'
import { FuzzyDate } from 'fuzzy-date-ts'
import { useEventStore } from '@/stores/eventStore'
import { hasTagById } from '@/utils/tag-util'

const drawerStore = useDrawerStore()
const { t } = useI18n()
const title = computed(() =>
  drawerStore.editingEvent ? t('event.edit_event') : t('event.create_event'),
)

const formModel = reactive({
  date: {
    year: null as number | null,
    month: null as number | null,
    day: null as number | null,
  },
  title: {
    zhCN: '',
    enUS: '',
  },
  description: {
    zhCN: '',
    enUS: '',
  },
  tags: [] as RuntimeTag[],
})

const resetForm = () => {
  if (drawerStore.editingEvent) {
    Object.assign(formModel, {
      title: structuredClone(toRaw(drawerStore.editingEvent.title)),
      description: structuredClone(toRaw(drawerStore.editingEvent.description)),
      date: structuredClone(toRaw(drawerStore.editingEvent.date)),
      tags: [...drawerStore.editingEvent.tags],
    })
    return
  }
  formModel.title = {
    zhCN: '',
    enUS: '',
  }
  formModel.description = {
    zhCN: '',
    enUS: '',
  }
  formModel.tags = []
}

watch(() => drawerStore.editingEvent, resetForm, { immediate: true })

const eventStore = useEventStore()

const handleConfirm = () => {
  const dateOptions = {
    year: formModel.date.year ?? new Date().getFullYear(),
    month: formModel.date.month ?? undefined,
    day: formModel.date.day ?? undefined,
  }
  const date = new FuzzyDate(dateOptions)
  const eventData = {
    id: drawerStore.editingEvent ? drawerStore.editingEvent.id : uuidv4(),
    date,
    title: formModel.title,
    description: formModel.description,
    tags: formModel.tags,
  }
  if (drawerStore.editingEvent) {
    eventStore.updateEvent(eventData)
  } else {
    eventStore.addEvent(eventData)
  }
  resetForm()
  drawerStore.showEditEventDrawer = false
}

const handleCancel = () => {
  resetForm()
  drawerStore.showEditEventDrawer = false
}

const handleDelete = () => {
  if (drawerStore.editingEvent) {
    eventStore.deleteEvent(drawerStore.editingEvent.id)
    resetForm()
    drawerStore.showEditEventDrawer = false
  }
}

const hoveringTagPool = ref(false)

const dragTagStore = useDragTagStore()

const onTagDropped = (event: DragEvent) => {
  event.preventDefault()

  const dragData = dragTagStore.getDragData(event.dataTransfer!)
  if (!dragData) return

  // Handle tag drops
  if (dragData.type === 'tag') {
    if (!hasTagById(formModel.tags, dragData.tag)) {
      formModel.tags.push(dragData.tag)
    }
  }
}
</script>

<style scoped>
.tag-pool {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
  padding: 8px 8px 16px 8px;
}
</style>
