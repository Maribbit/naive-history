<template>
  <div class="tag-panel">
    <div class="search-container" :style="{ borderColor: themeVars.borderColor }">
      <div class="search-wrapper">
        <n-input
          v-model:value="searchText"
          :placeholder="t('tag.search_placeholder')"
          clearable
          class="search-input"
        >
          <template #prefix>
            <n-icon :component="Search20Regular" />
          </template>
        </n-input>

        <!-- 过滤按钮组 -->
        <div class="filter-buttons-container">
          <n-tooltip placement="bottom" trigger="hover">
            <template #trigger>
              <n-button
                circle
                size="small"
                :type="tagTypeFilters.includes('participant') ? 'primary' : 'default'"
                @click="toggleTagTypeFilter('participant')"
                class="filter-button"
              >
                <template #icon>
                  <n-icon :component="Person20Regular" />
                </template>
              </n-button>
            </template>
            {{ t('tag.participant') }}
          </n-tooltip>

          <n-tooltip placement="bottom" trigger="hover">
            <template #trigger>
              <n-button
                circle
                size="small"
                :type="tagTypeFilters.includes('location') ? 'primary' : 'default'"
                @click="toggleTagTypeFilter('location')"
                class="filter-button"
              >
                <template #icon>
                  <n-icon :component="Location20Regular" />
                </template>
              </n-button>
            </template>
            {{ t('tag.location') }}
          </n-tooltip>

          <n-tooltip placement="bottom" trigger="hover">
            <template #trigger>
              <n-button
                circle
                size="small"
                :type="tagTypeFilters.includes('tag') ? 'primary' : 'default'"
                @click="toggleTagTypeFilter('tag')"
                class="filter-button"
              >
                <template #icon>
                  <n-icon :component="Tag20Regular" />
                </template>
              </n-button>
            </template>
            {{ t('tag.tag') }}
          </n-tooltip>
        </div>
      </div>
    </div>
    <div class="content-container">
      <n-scrollbar class="tag-scrollbar">
        <div class="tag-list">
          <n-empty v-if="!hasAnyTags" :description="t('tag.no_tags')" />
          <div v-else class="tag-grid">
            <n-tag
              v-for="tag in sortedTags"
              :key="tag.id"
              :color="tagColorObject(tag)"
              class="tag-item"
              size="small"
              :bordered="selectedTag?.id === tag.id"
              @click="selectTag(tag)"
              :style="
                selectedTag?.id === tag.id
                  ? { border: '2px solid var(--n-border-color)', fontWeight: 'bold' }
                  : {}
              "
            >
              <template #icon>
                <n-icon>
                  <component :is="getTagIcon(tag.type)" />
                </n-icon>
              </template>
              {{ getLocalizedText(tag.name) }}
            </n-tag>
          </div>
        </div>
      </n-scrollbar>

      <!-- 标签详细信息 -->
      <div class="tag-details" v-if="selectedTag">
        <div class="tag-details-content">
          <div
            class="tag-description"
            :style="{
              borderLeft: `4px solid ${selectedTag.color}`,
              borderRight: `4px solid ${selectedTag.color}`,
            }"
          >
            <template v-if="selectedTag.description">
              <p>{{ getLocalizedText(selectedTag.description) }}</p>
            </template>
            <template v-else>
              <p class="no-description">{{ t('tag.no_description') }}</p>
            </template>
          </div>
        </div>

        <div
          class="tag-header"
          :style="{
            backgroundColor: selectedTag.color,
          }"
        >
          <n-h5
            class="tag-name"
            :style="{
              color: getOptimalTextColor(selectedTag.color),
            }"
            >{{ getLocalizedText(selectedTag.name) }}</n-h5
          >
        </div>
      </div>
    </div>

    <!-- 底部栏，包含收起按钮和添加标签按钮 -->
    <div class="panel-footer" :style="{ borderColor: themeVars.borderColor }">
      <div class="panel-footer-content">
        <!-- 收起面板按钮 -->
        <n-button circle size="small" @click="closePanel" class="panel-control-btn">
          <template #icon>
            <n-icon size="16">
              <PanelLeftContract20Filled />
            </n-icon>
          </template>
        </n-button>

        <!-- 添加标签按钮 -->
        <n-button circle size="small" @click="openAddTagModal" class="panel-control-btn">
          <template #icon>
            <n-icon size="16">
              <BookmarkAdd20Regular />
            </n-icon>
          </template>
        </n-button>
      </div>
    </div>

    <!-- 添加标签模态框 -->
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
              <n-color-picker v-model:value="formModel.color" :swatches="presetColors" />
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
                <n-input
                  v-model:value="formModel.nameZh"
                  :placeholder="t('tag.name_placeholder')"
                />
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
                <n-input
                  v-model:value="formModel.nameEn"
                  :placeholder="t('tag.name_placeholder')"
                />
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch, inject } from 'vue'
import { useTagStore, type TagType } from '@/stores/tagStore'
import { useEventStore } from '@/stores/eventStore'
import { getLocalizedText } from '@/utils/localization'
import { generateTagColorObject, getOptimalTextColor } from '@/utils/color'
import { currentLanguage } from '@/i18n'
import {
  NTag,
  NEmpty,
  NScrollbar,
  NInput,
  NIcon,
  NH5,
  NButton,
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
  NTooltip,
} from 'naive-ui'
import {
  Person20Regular,
  Location20Regular,
  Tag20Regular,
  Search20Regular,
  BookmarkAdd20Regular,
  PanelLeftContract20Filled,
} from '@vicons/fluent'
import { useI18n } from 'vue-i18n'
import type { Tag } from '@/types/core'
import { v4 as uuidv4 } from 'uuid'
import type { FormInst, FormRules, SelectOption } from 'naive-ui'
import { useThemeVars } from 'naive-ui'

const themeVars = useThemeVars()
const tagStore = useTagStore()
const eventStore = useEventStore()
const { t } = useI18n()

// 注入面板控制函数
const panelControls = inject('panelControls') as
  | {
      closePanel: () => void
      isPanelMode: { value: boolean }
    }
  | undefined

// 关闭面板的方法
const closePanel = () => {
  if (panelControls) {
    panelControls.closePanel()
  } else {
    // 如果未注入面板控制，则通过事件通知父组件
    emit('close-panel')
  }
}

// 定义事件
const emit = defineEmits<{
  'close-panel': []
}>()

// 根据当前语言设置默认选择的语言
const getDefaultLanguages = () => {
  // 如果当前是中文，则默认选中中文，并将英文作为可选
  // 如果当前是英文，则默认选中英文，并将中文作为可选
  return currentLanguage.value === 'zhCN' ? ['zh'] : ['en']
}

// 选中的标签
const selectedTag = ref<Tag | null>(null)

// 标签模态框
const showAddTagModal = ref(false)
const formRef = ref<FormInst | null>(null)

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

// 表单模型
const formModel = reactive({
  type: 'tag' as TagType,
  nameZh: '',
  nameEn: '',
  color: '#2080f0',
  descriptionZh: '',
  descriptionEn: '',
})

// 打开模态框时重置语言选择
const openAddTagModal = () => {
  showAddTagModal.value = true
  selectedLanguages.value = getDefaultLanguages()
}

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

// 监听语言选择变化
watch(selectedLanguages, () => {
  formRef.value?.validate()
})

// 预设颜色 - 减少到7个典型颜色
const presetColors = [
  '#FF0000', // 红色
  '#FF8C00', // 橙色
  '#FFD700', // 金色
  '#008000', // 绿色
  '#0000FF', // 蓝色
  '#800080', // 紫色
  '#000000', // 黑色
]

// 标签类型选项
const tagTypeOptions = computed<SelectOption[]>(() => [
  { label: t('tag.participant'), value: 'participant' },
  { label: t('tag.location'), value: 'location' },
  { label: t('tag.tag'), value: 'tag' },
])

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
        id: `${formModel.type}-${uuidv4().substring(0, 8)}`,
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
      if (formModel.type === 'participant') {
        tagStore.addParticipant(newTag)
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

// 选择标签
const selectTag = (tag: Tag) => {
  if (selectedTag.value?.id === tag.id) {
    // 如果点击的是已选中的标签，取消选择
    selectedTag.value = null
  } else {
    // 否则，选择新标签
    selectedTag.value = tag
  }
}

// 加载所有数据
eventStore.loadEvents()

// 标签类型过滤器(多选)
const tagTypeFilters = ref<TagType[]>([])

// 切换标签类型过滤
const toggleTagTypeFilter = (type: TagType) => {
  if (tagTypeFilters.value.includes(type)) {
    // 如果已选中，则移除
    tagTypeFilters.value = tagTypeFilters.value.filter((t) => t !== type)
  } else {
    // 否则，添加到选中列表
    tagTypeFilters.value.push(type)
  }
}

// 标签搜索
const searchText = ref('')
const filteredTags = computed(() => {
  // 先获取所有带类型的标签
  let tags = tagStore.getAllTags()

  // 按类型过滤(支持多选)
  if (tagTypeFilters.value.length > 0) {
    tags = tags.filter((tag) => tagTypeFilters.value.includes(tag.type))
  }

  // 然后按搜索文本过滤
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    return tags.filter((tag) => {
      const name = getLocalizedText(tag.name)?.toLowerCase() || ''
      return name.includes(search)
    })
  }

  return tags
})

// 按颜色排序标签
const sortedTags = computed(() => {
  return [...filteredTags.value].sort((a, b) => {
    // 十六进制颜色值转换为HSL值的色相进行排序
    const colorA = a.color.replace('#', '')
    const colorB = b.color.replace('#', '')
    return colorA.localeCompare(colorB)
  })
})

// 标签颜色
const tagColorObject = (tag: { color: string }) => {
  return generateTagColorObject(tag.color)
}

// 获取标签图标
const getTagIcon = (type: TagType) => {
  if (type === 'participant') return Person20Regular
  if (type === 'location') return Location20Regular
  return Tag20Regular
}

// 是否有任何标签
const hasAnyTags = computed(() => {
  return (
    tagStore.participants.length > 0 || tagStore.locations.length > 0 || tagStore.tags.length > 0
  )
})
</script>

<style scoped>
.tag-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.search-container {
  padding: 0;
  flex-shrink: 0;
  border-bottom: 1px solid;
  height: 34px;
  display: flex;
  align-items: center;
}

.search-wrapper {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0;
  gap: 8px;
}

.search-input {
  flex: 1;
}

.filter-buttons-container {
  display: flex;
  gap: 4px;
  margin-left: auto;
}

.filter-button {
  margin: 0;
  position: relative;
  transition: all 0.2s ease;
}

.content-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: 32px; /* 与底部栏高度一致 */
}

.tag-scrollbar {
  flex: 1;
  overflow: auto;
}

.tag-list {
  height: 100%;
}

.tag-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
}

.tag-item {
  cursor: pointer;
  margin-right: 0;
  transition: all 0.2s ease;
}

.tag-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 标签详细信息样式 */
.tag-details {
  margin-top: auto;
  background-color: var(--n-color);
  flex-shrink: 0;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
}

.tag-header {
  text-align: center;
  order: 2;
}

.tag-name {
  margin: 0;
  font-weight: bold;
}

.tag-details-content {
  padding: 12px 16px;
  order: 1;
}

.tag-description {
  padding: 8px 12px;
  border-radius: 4px;
}

.tag-description p {
  margin: 0;
  line-height: 1.5;
}

.no-description {
  font-style: italic;
}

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

/* 底部栏样式 */
.panel-footer {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 32px;
  background-color: var(--n-color);
  border-top: 1px solid;
  z-index: 10;
}

.panel-footer-content {
  height: 100%;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 0 8px;
  align-items: center;
}

.panel-control-btn {
  margin: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
