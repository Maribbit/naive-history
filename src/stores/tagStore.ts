import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RuntimeTagUnion } from '@/types/runtime'

export const useTagStore = defineStore('tags', () => {
  const allTags = ref<RuntimeTagUnion[]>([])

  const setAllTags = (data: RuntimeTagUnion[]) => {
    allTags.value = data
  }

  const findTagById = (id: string) => {
    return allTags.value.find((t) => t.id === id)
  }

  return {
    allTags,
    setAllTags,
    findTagById,
  }
})
