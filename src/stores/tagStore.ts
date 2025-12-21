import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RuntimeTag, RuntimeTagUnion } from '@/types/runtime'

export const useTagStore = defineStore('tags', () => {

  const allTags = ref<RuntimeTagUnion[]>([])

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
      Object.assign(allTags.value[index], data, { id })
    }
  }

  return {
    allTags,
    setAllTags,
    addTag,
    findTagById,
    updateTag,
  }
})
