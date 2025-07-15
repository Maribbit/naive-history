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
        <n-form-item :label="t('tag.type')" path="type" label-placement="left">
          <n-radio-group v-model:value="formModel.type">
            <n-radio value="tag">{{ t('tag.tag') }}</n-radio>
            <n-radio value="person">{{ t('tag.person') }}</n-radio>
          </n-radio-group>
        </n-form-item>
        <n-form-item :label="t('tag.color')" path="color" label-placement="left">
          <n-color-picker
            v-model:value="formModel.color"
            :show-alpha="false"
            :swatches="presetColors"
          />
        </n-form-item>
        <n-form-item :label="t('tag.birth')" path="title" v-if="formModel.type === 'person'">
          <n-input-number
            v-model:value="formModel.birth.year"
            :placeholder="t('common.year')"
            :min="-10000"
            :max="9999"
            :show-button="false"
            :style="{ 'flex-grow': 1 }"
          />
          <span :style="{ margin: '0 4px' }">-</span>
          <n-input-number
            v-model:value="formModel.birth.month"
            :placeholder="t('common.month')"
            :min="1"
            :max="12"
            :show-button="false"
            :style="{ 'flex-shrink': 1.5 }"
          />
          <span :style="{ margin: '0 4px' }">-</span>
          <n-input-number
            v-model:value="formModel.birth.day"
            :placeholder="t('common.day')"
            :min="1"
            :max="31"
            :show-button="false"
            :style="{ 'flex-shrink': 1.5 }"
          />
        </n-form-item>
        <n-form-item :label="t('tag.death')" path="title" v-if="formModel.type === 'person'">
          <n-input-number
            v-model:value="formModel.death.year"
            :placeholder="t('common.year')"
            :min="-10000"
            :max="9999"
            :show-button="false"
            :style="{ 'flex-grow': 1 }"
          />
          <span :style="{ margin: '0 4px' }">-</span>
          <n-input-number
            v-model:value="formModel.death.month"
            :placeholder="t('common.month')"
            :min="1"
            :max="12"
            :show-button="false"
            :style="{ 'flex-shrink': 1.5 }"
          />
          <span :style="{ margin: '0 4px' }">-</span>
          <n-input-number
            v-model:value="formModel.death.day"
            :placeholder="t('common.day')"
            :min="1"
            :max="31"
            :show-button="false"
            :style="{ 'flex-shrink': 1.5 }"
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
import {
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NInput,
  NColorPicker,
  NButton,
  NRadioGroup,
  NRadio,
  NInputNumber,
} from 'naive-ui'
import { useDrawerStore } from '@/stores/drawerStore'
import { computed, reactive, toRaw, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { v4 as uuidv4 } from 'uuid'
import { useTagStore } from '@/stores/tagStore'
import { FuzzyDate } from 'fuzzy-date-ts'
import type { RuntimePerson, RuntimeTag } from '@/types/runtime'

const drawerStore = useDrawerStore()
const { t } = useI18n()
const title = computed(() => (drawerStore.editingTag ? t('tag.edit_tag') : t('tag.add_new_tag')))

const formModel = reactive({
  type: 'tag' as const as 'tag' | 'person',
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
    if (drawerStore.editingTag.type === 'tag') {
      Object.assign(formModel, {
        ...structuredClone(toRaw(drawerStore.editingTag)),
        type: 'tag',
        birth: { year: null, month: null, day: null },
        death: { year: null, month: null, day: null },
      })
    }
    if (drawerStore.editingTag.type === 'person') {
      Object.assign(formModel, {
        ...structuredClone(toRaw(drawerStore.editingTag)),
        type: 'person',
        birth: {
          year: drawerStore.editingTag.birth?.year ?? null,
          month: drawerStore.editingTag.birth?.month ?? null,
          day: drawerStore.editingTag.birth?.day ?? null,
        },
        death: {
          year: drawerStore.editingTag.death?.year ?? null,
          month: drawerStore.editingTag.death?.month ?? null,
          day: drawerStore.editingTag.death?.day ?? null,
        },
      })
    }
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
  if (formModel.type === 'tag') {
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
  }
  if (formModel.type === 'person') {
    submitPerson(
      toRaw({
        ...formModel,
        type: 'person',
        color: formModel.color,
        name: toRaw(formModel.name),
        description: toRaw(formModel.description),
        birth: formModel.birth.year
          ? new FuzzyDate({
              year: formModel.birth.year,
              month: formModel.birth.month ?? undefined,
              day: formModel.birth.day ?? undefined,
            })
          : undefined,
        death: formModel.death.year
          ? new FuzzyDate({
              year: formModel.death.year,
              month: formModel.death.month ?? undefined,
              day: formModel.death.day ?? undefined,
            })
          : undefined,
      }),
    )
  }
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

const submitPerson = (person: Omit<RuntimePerson, 'id'>) => {
  if (drawerStore.editingTag) {
    tagStore.updateTag(drawerStore.editingTag.id, person)
  } else {
    tagStore.addPerson({ ...person, id: uuidv4() })
  }
}

const handleCancel = () => {
  resetForm()
  drawerStore.showEditTagDrawer = false
}
</script>
