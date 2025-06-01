import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RuntimePerson, RuntimeTag, RuntimeTagUnion } from '@/types/runtime'
import { getLocalizedText } from '@/utils/localization'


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
  const getAllTags = (): RuntimeTagUnion[] => {
    return [
      ...people.value,
      ...tags.value,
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
  }
})
