<template>
  <n-modal v-model:show="showAddTagModal" :mask-closable="false">
    <n-card
      style="width: 400px"
      :title="t('tag.add_new_tag')"
      :bordered="false"
      size="huge"
      role="dialog"
      aria-modal="true"
    >
      <n-form
        ref="formRef"
        :model="formModel"
        :rules="rules"
        label-placement="top"
        label-width="auto"
        require-mark-placement="right-hanging"
      >
        <!-- 类型和颜色选择（同一行） -->
        <n-space :size="12" item-style="flex: 1">
          <n-form-item :label="t('tag.type')" path="type">
            <n-select v-model:value="formModel.type" :options="tagTypeOptions" />
          </n-form-item>

          <n-form-item :label="t('tag.color')" path="color">
            <n-color-picker
              v-model:value="formModel.color"
              :swatches="presetColors"
              :show-alpha="false"
            />
          </n-form-item>
        </n-space>

        <!-- 中文部分 -->
        <div class="form-section">
          <div
            class="lang-header"
            :class="{ 'lang-header-selected': selectedLanguages.includes('zh') }"
            @click="toggleLanguage('zh')"
          >
            <n-checkbox :checked="selectedLanguages.includes('zh')" />
            <n-text strong>{{ t('tag.chinese') }}</n-text>
          </div>

          <div v-if="selectedLanguages.includes('zh')" class="form-content">
            <n-form-item :label="t('tag.name')" path="nameZh">
              <n-input v-model:value="formModel.nameZh" :placeholder="t('tag.name_placeholder')" />
            </n-form-item>

            <n-form-item :label="t('tag.description')" path="descriptionZh">
              <n-input
                v-model:value="formModel.descriptionZh"
                type="textarea"
                :placeholder="t('tag.description_placeholder')"
                :autosize="{
                  minRows: 2,
                  maxRows: 3,
                }"
              />
            </n-form-item>
          </div>
        </div>

        <!-- 英文部分 -->
        <div class="form-section">
          <div
            class="lang-header"
            :class="{ 'lang-header-selected': selectedLanguages.includes('en') }"
            @click="toggleLanguage('en')"
          >
            <n-checkbox :checked="selectedLanguages.includes('en')" />
            <n-text strong>{{ t('tag.english') }}</n-text>
          </div>

          <div v-if="selectedLanguages.includes('en')" class="form-content">
            <n-form-item :label="t('tag.name')" path="nameEn">
              <n-input v-model:value="formModel.nameEn" :placeholder="t('tag.name_placeholder')" />
            </n-form-item>

            <n-form-item :label="t('tag.description')" path="descriptionEn">
              <n-input
                v-model:value="formModel.descriptionEn"
                type="textarea"
                :placeholder="t('tag.description_placeholder')"
                :autosize="{
                  minRows: 2,
                  maxRows: 3,
                }"
              />
            </n-form-item>
          </div>
        </div>

        <!-- 语言选择提示 -->
        <n-alert v-if="selectedLanguages.length === 0" type="warning" class="language-alert">
          {{ t('tag.language_required') }}
        </n-alert>
      </n-form>

      <template #footer>
        <div style="display: flex; justify-content: flex-end; gap: 12px">
          <n-button @click="showAddTagModal = false">{{ t('common.cancel') }}</n-button>
          <n-button type="primary" :disabled="!isFormValid" @click="handleAddTag">
            {{ t('common.confirm') }}
          </n-button>
        </div>
      </template>
    </n-card>
  </n-modal>
</template>

<script setup lang="ts">
import {
  NModal,
  NCard,
  NForm,
  NFormItem,
  NSelect,
  NColorPicker,
  NText,
  NCheckbox,
  NSpace,
  NAlert,
  NInput,
  NButton,
  type FormRules,
  type SelectOption,
  type FormInst,
} from 'naive-ui'
import { currentLanguage } from '@/i18n'
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTagStore, type TagType } from '@/stores/tagStore'
import { v4 as uuidv4 } from 'uuid'

const showAddTagModal = defineModel('show', { type: Boolean })

const { t } = useI18n()

const formRef = ref<FormInst | null>(null)

// 表单模型
const formModel = reactive({
  type: 'tag' as TagType,
  nameZh: '',
  nameEn: '',
  color: '#2080f0',
  descriptionZh: '',
  descriptionEn: '',
})

const tagStore = useTagStore()

// 根据当前语言设置默认选择的语言
const getDefaultLanguages = () => {
  // 如果当前是中文，则默认选中中文，并将英文作为可选
  // 如果当前是英文，则默认选中英文，并将中文作为可选
  return currentLanguage.value === 'zhCN' ? ['zh'] : ['en']
}

// 语言选择，根据当前系统语言默认选择相应语言
const selectedLanguages = ref<string[]>(getDefaultLanguages())

// 切换语言选择
const toggleLanguage = (lang: string) => {
  if (selectedLanguages.value.includes(lang)) {
    // 允许取消选择任何语言，不再有限制
    selectedLanguages.value = selectedLanguages.value.filter((l) => l !== lang)
  } else {
    // 如果未选中，则添加
    selectedLanguages.value.push(lang)
  }
}

// 监听语言选择变化
watch(selectedLanguages, () => {
  formRef.value?.validate()
})

// 打开模态框时重置语言选择
watch(showAddTagModal, (value, oldValue) => {
  if (value && !oldValue) {
    selectedLanguages.value = getDefaultLanguages()
  }
})

// 预设颜色 - 7个典型颜色
const presetColors = [
  '#FF0000', // 红色
  '#FF8C00', // 橙色
  '#FFD700', // 金色
  '#008000', // 绿色
  '#0000FF', // 蓝色
  '#800080', // 紫色
  '#000000', // 黑色
]

// 表单验证规则
const rules: FormRules = {
  type: {
    required: true,
    message: t('tag.type_required'),
  },
  nameZh: [
    {
      required: true,
      validator: (rule, value) => {
        if (!selectedLanguages.value.includes('zh')) return true
        return value.trim() !== '' || new Error(t('tag.name_required'))
      },
      trigger: ['input', 'blur'],
    },
  ],
  nameEn: [
    {
      required: true,
      validator: (rule, value) => {
        if (!selectedLanguages.value.includes('en')) return true
        return value.trim() !== '' || new Error(t('tag.name_required'))
      },
      trigger: ['input', 'blur'],
    },
  ],
  color: {
    required: true,
    message: t('tag.color_required'),
  },
}

// 标签类型选项
const tagTypeOptions = computed<SelectOption[]>(() => [
  { label: t('tag.person'), value: 'person' },
  { label: t('tag.location'), value: 'location' },
  { label: t('tag.tag'), value: 'tag' },
])

// 重置表单
const resetForm = () => {
  formModel.type = 'tag'
  formModel.nameZh = ''
  formModel.nameEn = ''
  formModel.color = '#2080f0'
  formModel.descriptionZh = ''
  formModel.descriptionEn = ''
  selectedLanguages.value = getDefaultLanguages()
  formRef.value?.restoreValidation()
}

// 判断表单是否有效
const isFormValid = computed(() => {
  // 至少选择一种语言
  if (selectedLanguages.value.length === 0) return false

  // 根据选择的语言验证名称
  if (selectedLanguages.value.includes('zh') && formModel.nameZh.trim() === '') return false
  if (selectedLanguages.value.includes('en') && formModel.nameEn.trim() === '') return false

  // 颜色必填
  return formModel.color !== ''
})

// 添加标签
const handleAddTag = () => {
  formRef.value?.validate((errors) => {
    if (!errors) {
      // 创建新标签对象
      const newTag = {
        id: uuidv4(),
        name: {
          zhCN: selectedLanguages.value.includes('zh') ? formModel.nameZh : undefined,
          enUS: selectedLanguages.value.includes('en') ? formModel.nameEn : undefined,
        },
        color: formModel.color,
        description: {
          zhCN:
            selectedLanguages.value.includes('zh') && formModel.descriptionZh
              ? formModel.descriptionZh
              : undefined,
          enUS:
            selectedLanguages.value.includes('en') && formModel.descriptionEn
              ? formModel.descriptionEn
              : undefined,
        },
      }

      // 根据类型保存到不同的数组
      if (formModel.type === 'person') {
        tagStore.addPerson(newTag)
      } else if (formModel.type === 'location') {
        tagStore.addLocation(newTag)
      } else {
        tagStore.addTag(newTag)
      }

      // 重置表单并关闭模态框
      resetForm()
      showAddTagModal.value = false
    }
  })
}
</script>

<style scoped>
/* 表单样式 */
.form-section {
  border: 1px solid var(--n-border-color);
  border-radius: 4px;
  margin-bottom: 16px;
}

.lang-header {
  padding: 10px 12px;
  border-bottom: 1px dashed var(--n-border-color);
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.lang-header:hover {
  background-color: var(--n-hover-color);
}

.lang-header-selected {
  background-color: var(--n-item-color-active);
}

.form-content {
  padding: 12px;
}

.language-selector {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
  padding: 4px 0;
  border-bottom: 1px solid var(--n-border-color);
}

.language-alert {
  margin-top: 16px;
  margin-bottom: 16px;
}
</style>
