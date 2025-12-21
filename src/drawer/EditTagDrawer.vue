<template>
  <n-drawer
    v-model:show="drawerStore.showEditTagDrawer"
    :default-width="300"
    :min-width="200"
    :max-width="400"
    placement="left"
    :mask-closable="false"
    :resizable="true"
    :trap-focus="false"
    :block-scroll="false"
    :show-mask="false"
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
        <n-form-item :label="t('tag.color')" path="color" label-placement="left">
          <n-color-picker
            v-model:value="formModel.color"
            :show-alpha="false"
            :swatches="presetColors"
          />
        </n-form-item>
        <fieldset>
          <legend>中文</legend>
          <n-form-item label="名称" path="name.zhCN" :show-label="false">
            <n-input v-model:value="formModel.name.zhCN" placeholder="名称" />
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
          <n-form-item label="Name" path="name.enUS" :show-label="false">
            <n-input v-model:value="formModel.name.enUS" placeholder="Name" />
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
      </n-form>
      <template #footer>
        <n-button text @click="handleCancel">{{ t('common.cancel') }}</n-button>
        <n-button text @click="resetForm">{{ t('common.reset') }}</n-button>
        <n-button text @click="handleConfirm">{{ t('common.confirm') }}</n-button>
      </template>
    </n-drawer-content>
  </n-drawer>
</template>

<script lang="ts" setup>
import { NDrawer, NDrawerContent, NForm, NFormItem, NInput, NColorPicker, NButton } from 'naive-ui'
import { useDrawerStore } from '@/stores/drawerStore'
import { computed, reactive, toRaw, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { v4 as uuidv4 } from 'uuid'
import { useTagStore } from '@/stores/tagStore'
import type { RuntimeTag } from '@/types/runtime'

const drawerStore = useDrawerStore()
const { t } = useI18n()
const title = computed(() => (drawerStore.editingTag ? t('tag.edit_tag') : t('tag.add_new_tag')))

const formModel = reactive({
  birth: {
    year: null as number | null,
    month: null as number | null,
    day: null as number | null,
  },
  death: {
    year: null as number | null,
    month: null as number | null,
    day: null as number | null,
  },
  name: {
    zhCN: '',
    enUS: '',
  },
  color: '#2080f0',
  description: {
    zhCN: '',
    enUS: '',
  },
})

const resetForm = () => {
  if (drawerStore.editingTag) {
    Object.assign(formModel, {
      ...structuredClone(toRaw(drawerStore.editingTag)),
      type: 'tag',
      birth: { year: null, month: null, day: null },
      death: { year: null, month: null, day: null },
    })
    return
  }
  formModel.name = {
    zhCN: '',
    enUS: '',
  }
  formModel.description = {
    zhCN: '',
    enUS: '',
  }
}

watch(() => drawerStore.editingTag, resetForm, { immediate: true })

const presetColors = [
  '#FF0000', // 红色
  '#FF8C00', // 橙色
  '#FFD700', // 金色
  '#008000', // 绿色
  '#0000FF', // 蓝色
  '#800080', // 紫色
  '#000000', // 黑色
]

const tagStore = useTagStore()
const handleConfirm = () => {
  submitTag(
    toRaw({
      type: 'tag',
      color: formModel.color,
      birth: undefined,
      death: undefined,
      name: toRaw(formModel.name),
      description: toRaw(formModel.description),
    }),
  )
  resetForm()
  drawerStore.showEditTagDrawer = false
}

const submitTag = (tag: Omit<RuntimeTag, 'id'>) => {
  if (drawerStore.editingTag) {
    tagStore.updateTag(drawerStore.editingTag.id, tag)
  } else {
    tagStore.addTag({ ...tag, id: uuidv4() })
  }
}

const handleCancel = () => {
  resetForm()
  drawerStore.showEditTagDrawer = false
}
</script>
