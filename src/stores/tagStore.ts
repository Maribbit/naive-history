import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RuntimePerson, RuntimeTag, RuntimeTagUnion } from '@/types/runtime'

export const useTagStore = defineStore('tags', () => {

  const allTags = ref<RuntimeTagUnion[]>([])

  const getAllTagsOfType = (type: "person" | "tag") => {
    return allTags.value.filter(tag => tag.type === type)
  }

  // 添加新标签
  const addPerson = (person: RuntimePerson) => {
    allTags.value.push(person)
  }

  const setAllTags = (data: RuntimeTagUnion[]) => {
    allTags.value = data;
  }

  const addTag = (tag: RuntimeTag) => {
    allTags.value.push(tag)
  }

  const findTagById = (id: string) => {
    return allTags.value.find((t) => t.id === id)
  }

  const updateTag = (id: string, data: Partial<RuntimeTagUnion>) => {
    const index = allTags.value.findIndex((t) => t.id === id)
    if (index !== -1) {
      allTags.value[index] = {
        ...allTags.value[index],
        ...data,
        id
      }
    }
  }

  return {
    allTags,
    getAllTagsOfType,
    setAllTags,
    addPerson,
    addTag,
    findTagById,
    updateTag,
  }
})
