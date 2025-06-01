import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RuntimePerson, RuntimeTag, RuntimeTagUnion } from '@/types/runtime'
import { getLocalizedText } from '@/utils/localization'

// 标签分类类型
export type TagType = 'person' | 'tag'

// 扩展包含类型的标签类型
export type TagWithType = RuntimeTagUnion & { type: TagType }

export const useTagStore = defineStore('tags', () => {
  // 状态
  const people = ref<RuntimePerson[]>([])
  const tags = ref<RuntimeTag[]>([])

  // 设置基础数据
  const setPeople = (data: RuntimePerson[]) => {
    people.value = data
  }

  const setTags = (data: RuntimeTag[]) => {
    tags.value = data
  }

  // 添加新标签
  const addPerson = (person: RuntimePerson) => {
    people.value.push(person)
  }

  const addTag = (tag: RuntimeTag) => {
    tags.value.push(tag)
  }

  // 根据ID查找
  const findPersonById = (id: string) => {
    return people.value.find((p) => p.id === id)
  }

  const findTagById = (id: string) => {
    return tags.value.find((t) => t.id === id)
  }

  // 获取所有标签（包括人物和普通标签）
  const getAllTags = (): TagWithType[] => {
    return [
      ...people.value.map((p) => ({ ...p, type: 'person' as TagType })),
      ...tags.value.map((t) => ({ ...t, type: 'tag' as TagType })),
    ]
  }

  // 获取所有标签的本地化名称（按字母顺序排序）
  const getAllTagsSorted = () => {
    return getAllTags().sort((a, b) => {
      const nameA = getLocalizedText(a.name) || ''
      const nameB = getLocalizedText(b.name) || ''
      return nameA.localeCompare(nameB)
    })
  }

  // 按类型获取标签
  const getTagsByType = (type: TagType) => {
    if (type === 'person') return people.value
    return tags.value
  }

  return {
    people,
    tags,
    setPeople,
    setTags,
    addPerson,
    addTag,
    findPersonById,
    findTagById,
    getAllTags,
    getAllTagsSorted,
    getTagsByType,
  }
})
