import type { RuntimeTagUnion } from '@/types/runtime'

/**
 * Check if a tag exists in an array by comparing IDs
 */
export const hasTagById = (tags: RuntimeTagUnion[], targetTag: RuntimeTagUnion): boolean => {
  return tags.some(tag => tag.id === targetTag.id)
}

/**
 * Find a tag in an array by ID
 */
export const findTagById = (tags: RuntimeTagUnion[], id: string): RuntimeTagUnion | undefined => {
  return tags.find(tag => tag.id === id)
}

/**
 * Remove a tag from an array by ID
 */
export const removeTagById = (tags: RuntimeTagUnion[], targetTag: RuntimeTagUnion): RuntimeTagUnion[] => {
  return tags.filter(tag => tag.id !== targetTag.id)
}

/**
 * Add a tag to an array if it doesn't already exist (by ID)
 */
export const addTagIfNotExists = (tags: RuntimeTagUnion[], newTag: RuntimeTagUnion): RuntimeTagUnion[] => {
  if (hasTagById(tags, newTag)) {
    return tags
  }
  return [...tags, newTag]
}
