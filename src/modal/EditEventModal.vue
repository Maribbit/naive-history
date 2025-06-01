<template>
  <n-modal v-model:show="showCreateEventModal" :mask-closable="false">
    <n-card
      style="width: 500px"
      :title="t(isEditMode ? 'event.edit_event' : 'event.create_event')"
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
        <!-- 日期字段（年-月-日分离） -->
        <n-flex align="center" justify="center">
          <n-form-item path="year" style="margin-bottom: 0">
            <n-input-number
              v-model:value="formModel.year"
              :placeholder="t('event.year')"
              :show-button="false"
              style="width: 100px"
              @blur="validateDate"
            />
          </n-form-item>
          <n-text style="margin: 0 4px">-</n-text>
          <n-form-item path="month" style="margin-bottom: 0">
            <n-input-number
              v-model:value="formModel.month"
              :placeholder="t('event.month')"
              :min="1"
              :max="12"
              :show-button="false"
              style="width: 80px"
              @blur="validateDate"
            />
          </n-form-item>
          <n-text style="margin: 0 4px">-</n-text>
          <n-form-item path="day" style="margin-bottom: 0">
            <n-input-number
              v-model:value="formModel.day"
              :placeholder="t('event.day')"
              :min="1"
              :max="31"
              :show-button="false"
              style="width: 80px"
              @blur="validateDate"
            />
          </n-form-item>
        </n-flex>

        <!-- 日期验证错误提示 -->
        <n-alert v-if="dateError" type="error" class="date-error">
          {{ dateError }}
        </n-alert>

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
            <n-form-item :label="t('event.title')" path="titleZh">
              <n-input
                v-model:value="formModel.titleZh"
                :placeholder="t('event.title_placeholder')"
              />
            </n-form-item>

            <n-form-item :label="t('event.description')" path="descriptionZh">
              <n-input
                v-model:value="formModel.descriptionZh"
                type="textarea"
                :placeholder="t('event.description_placeholder')"
                :autosize="{
                  minRows: 3,
                  maxRows: 5,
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
            <n-form-item :label="t('event.title')" path="titleEn">
              <n-input
                v-model:value="formModel.titleEn"
                :placeholder="t('event.title_placeholder')"
              />
            </n-form-item>

            <n-form-item :label="t('event.description')" path="descriptionEn">
              <n-input
                v-model:value="formModel.descriptionEn"
                type="textarea"
                :placeholder="t('event.description_placeholder')"
                :autosize="{
                  minRows: 3,
                  maxRows: 5,
                }"
              />
            </n-form-item>
          </div>
        </div>

        <!-- 已选标签预览 -->
        <div class="selected-tags-section">
          <div class="section-header">
            <n-text strong>{{ t('event.selected_tags') }}</n-text>
          </div>
          <div class="tags-container">
            <!-- 人物标签 -->
            <div v-if="personTags.length > 0" class="tag-group">
              <icon-tag v-for="person in personTags" :key="person.id" :tag="person" type="person" />
            </div>
            <!-- 普通标签 -->
            <div v-if="normalTags.length > 0" class="tag-group">
              <icon-tag v-for="tag in normalTags" :key="tag.id" :tag="tag" type="tag" />
            </div>
          </div>
        </div>

        <!-- 语言选择提示 -->
        <n-alert v-if="selectedLanguages.length === 0" type="warning" class="language-alert">
          {{ t('tag.language_required') }}
        </n-alert>
      </n-form>

      <template #footer>
        <div style="display: flex; justify-content: flex-end; gap: 12px">
          <n-button @click="showCreateEventModal = false">{{ t('common.cancel') }}</n-button>
          <n-button type="primary" :disabled="!isFormValid" @click="handleCreateEvent">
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
  NInputNumber,
  NText,
  NCheckbox,
  NAlert,
  NInput,
  NButton,
  NFlex,
  type FormRules,
  type FormInst,
} from 'naive-ui'
import { currentLanguage } from '@/i18n'
import { computed, reactive, ref, watch, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useEventStore } from '@/stores/eventStore'
import { v4 as uuidv4 } from 'uuid'
import IconTag from '@/components/IconTag.vue'
import { FuzzyDate, FuzzyDateHierarchyError, FuzzyDateCalendarError } from 'fuzzy-date-ts'
import type { FuzzyDateOptions } from 'fuzzy-date-ts'
import type { TagWithType, TagType } from '@/stores/tagStore'

interface Props {
  tags: TagWithType[]
  show: boolean
  eventId?: string
}
const editingEventTags: Ref<TagWithType[]> = ref([])

const props = defineProps<Props>()
const emit = defineEmits(['update:show'])

const showCreateEventModal = computed({
  get: () => props.show,
  set: (value) => emit('update:show', value),
})

const isEditMode = computed(() => Boolean(props.eventId))

const { t } = useI18n()
const formRef = ref<FormInst | null>(null)
const eventStore = useEventStore()

// 表单模型
const formModel = reactive({
  year: null as number | null,
  month: null as number | null,
  day: null as number | null,
  titleZh: '',
  titleEn: '',
  descriptionZh: '',
  descriptionEn: '',
})

// 日期验证错误
const dateError = ref<string | null>(null)

// 验证日期
const validateDate = () => {
  dateError.value = null

  // 如果所有日期字段都为空，则不需要验证
  if (formModel.year === null && formModel.month === null && formModel.day === null) {
    return true
  }

  try {
    // 获取当前日期用于默认年份
    const currentYear = new Date().getFullYear()

    // 创建模糊日期对象的选项
    const dateOptions: FuzzyDateOptions = {
      // 如果年份未提供，则使用当前年份作为默认值
      year: formModel.year !== null ? formModel.year : currentYear,
    }

    // 添加月份和日期（如果有的话）
    if (formModel.month !== null) {
      dateOptions.month = formModel.month
    }

    if (formModel.day !== null) {
      dateOptions.day = formModel.day
    }

    // 尝试创建FuzzyDate对象，这将触发验证
    new FuzzyDate(dateOptions)
    return true
  } catch (error) {
    if (error instanceof FuzzyDateHierarchyError) {
      dateError.value = t('event.date_hierarchy_error')
    } else if (error instanceof FuzzyDateCalendarError) {
      dateError.value = t('event.date_calendar_error')
    } else {
      dateError.value = t('event.date_invalid')
    }
    return false
  }
}

// 监听日期字段变化进行验证
watch([() => formModel.year, () => formModel.month, () => formModel.day], () => {
  validateDate()
})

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
watch(showCreateEventModal, (value, oldValue) => {
  if (value && !oldValue && !isEditMode.value) {
    selectedLanguages.value = getDefaultLanguages()
  }
})

// 按类型分类标签
const displayTags = computed(() => isEditMode.value ? editingEventTags.value : props.tags)

const personTags = computed(() => displayTags.value.filter((tag) => tag.type === 'person'))
const normalTags = computed(() => displayTags.value.filter((tag) => tag.type === 'tag'))

// 表单验证规则
const rules: FormRules = {
  titleZh: [
    {
      required: true,
      validator: (rule, value) => {
        if (!selectedLanguages.value.includes('zh')) return true
        return value.trim() !== '' || new Error(t('event.title_required'))
      },
      trigger: ['input', 'blur'],
    },
  ],
  titleEn: [
    {
      required: true,
      validator: (rule, value) => {
        if (!selectedLanguages.value.includes('en')) return true
        return value.trim() !== '' || new Error(t('event.title_required'))
      },
      trigger: ['input', 'blur'],
    },
  ],
}

const updateFormByEventId = (eventId: string) => {
  if (eventId) {
    const editingEvent = eventStore.getEventById(eventId);
    formModel.year = editingEvent?.date.year ?? null
    formModel.month = editingEvent?.date.month ?? null
    formModel.day = editingEvent?.date.day ?? null
    formModel.titleZh = editingEvent?.title.zhCN ?? ''
    formModel.titleEn = editingEvent?.title.enUS ?? ''
    formModel.descriptionZh = editingEvent?.description.zhCN ?? ''
    formModel.descriptionEn = editingEvent?.description.enUS ?? ''
    selectedLanguages.value = []
    if (editingEvent?.title.zhCN) selectedLanguages.value.push('zh')
    if (editingEvent?.title.enUS) selectedLanguages.value.push('en')
    editingEventTags.value = []
    if (editingEvent?.participants) editingEventTags.value.push(...editingEvent.participants.map((person) => ({...person, type: 'person' as TagType})))
    if (editingEvent?.tags) editingEventTags.value.push(...editingEvent.tags.map((tag) => ({...tag, type: 'tag' as TagType})))
  }
}

// 重置表单
const resetForm = () => {
  if (props.eventId) {
    updateFormByEventId(props.eventId)
    return
  }
  formModel.year = null
  formModel.month = null
  formModel.day = null
  formModel.titleZh = ''
  formModel.titleEn = ''
  formModel.descriptionZh = ''
  formModel.descriptionEn = ''
  selectedLanguages.value = getDefaultLanguages()
  formRef.value?.restoreValidation()
}

watch(() => props.eventId, () => resetForm(), { immediate: true })


// 判断表单是否有效
const isFormValid = computed(() => {
  // 至少选择一种语言
  if (selectedLanguages.value.length === 0) return false

  // 根据选择的语言验证标题
  if (selectedLanguages.value.includes('zh') && formModel.titleZh.trim() === '') return false
  if (selectedLanguages.value.includes('en') && formModel.titleEn.trim() === '') return false

  // 验证日期
  if (!validateDate()) return false

  return true
})

// 创建事件
const handleCreateEvent = () => {
  formRef.value?.validate((errors) => {
    if (!errors && validateDate()) {
      // 获取当前日期用于默认年份
      const currentYear = new Date().getFullYear()

      // 创建模糊日期对象的选项
      const dateOptions: FuzzyDateOptions = {
        // 如果年份未提供，则使用当前年份作为默认值
        year: formModel.year !== null ? formModel.year : currentYear,
      }

      // 添加月份和日期（如果有的话）
      if (formModel.month !== null) {
        dateOptions.month = formModel.month
      }

      if (formModel.month !== null && formModel.day !== null) {
        dateOptions.day = formModel.day
      }

      // 创建FuzzyDate对象
      const date = new FuzzyDate(dateOptions)

      // 创建事件对象
      const newEvent = {
        id: props.eventId ?? uuidv4(),
        date,
        title: {
          zhCN: selectedLanguages.value.includes('zh') ? formModel.titleZh : undefined,
          enUS: selectedLanguages.value.includes('en') ? formModel.titleEn : undefined,
        },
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
        participants: personTags.value,
        tags: normalTags.value,
      }

      // 添加事件
      if (!props.eventId) {
        eventStore.addEvent(newEvent)
      } else {
        eventStore.updateEvent(newEvent)
      }

      // 重置表单并关闭模态框
      resetForm()
      showCreateEventModal.value = false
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

.language-alert {
  margin-top: 16px;
  margin-bottom: 16px;
}

/* 标签预览样式 */
.selected-tags-section {
  border: 1px solid var(--n-border-color);
  border-radius: 4px;
  margin-bottom: 16px;
  padding: 12px;
}

.section-header {
  margin-bottom: 12px;
}

.tags-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* 日期验证错误提示样式 */
.date-error {
  margin-top: 16px;
  margin-bottom: 16px;
}
</style>
