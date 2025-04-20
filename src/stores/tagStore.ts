import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RuntimeParticipant, RuntimeLocation, RuntimeTag } from '@/types/runtime'
import { getLocalizedText } from '@/utils/localization'

// 标签分类类型
export type TagType = 'participant' | 'location' | 'tag'

export const useTagStore = defineStore('tags', () => {
  // 状态
  const participants = ref<RuntimeParticipant[]>([])
  const locations = ref<RuntimeLocation[]>([])
  const tags = ref<RuntimeTag[]>([])

  // 设置基础数据
  const setParticipants = (data: RuntimeParticipant[]) => {
    participants.value = data
  }

  const setLocations = (data: RuntimeLocation[]) => {
    locations.value = data
  }

  const setTags = (data: RuntimeTag[]) => {
    tags.value = data
  }

  // 添加新标签
  const addParticipant = (participant: RuntimeParticipant) => {
    participants.value.push(participant)
  }

  const addLocation = (location: RuntimeLocation) => {
    locations.value.push(location)
  }

  const addTag = (tag: RuntimeTag) => {
    tags.value.push(tag)
  }

  // 根据ID查找
  const findParticipantById = (id: string) => {
    return participants.value.find((p) => p.id === id)
  }

  const findLocationById = (id: string) => {
    return locations.value.find((l) => l.id === id)
  }

  const findTagById = (id: string) => {
    return tags.value.find((t) => t.id === id)
  }

  // 获取所有标签（包括人物、地点和普通标签）
  const getAllTags = () => {
    return [
      ...participants.value.map((p) => ({ ...p, type: 'participant' as TagType })),
      ...locations.value.map((l) => ({ ...l, type: 'location' as TagType })),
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
    if (type === 'participant') return participants.value
    if (type === 'location') return locations.value
    return tags.value
  }

  return {
    participants,
    locations,
    tags,
    setParticipants,
    setLocations,
    setTags,
    addParticipant,
    addLocation,
    addTag,
    findParticipantById,
    findLocationById,
    findTagById,
    getAllTags,
    getAllTagsSorted,
    getTagsByType,
  }
})
