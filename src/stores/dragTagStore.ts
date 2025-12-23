import type { RuntimeTagUnion } from "@/types/runtime"
import { defineStore } from "pinia"

// Define the drag data structure types
export interface TagDragData {
  type: 'tag'
  tag: RuntimeTagUnion
}

export type DragData = TagDragData

export const useDragTagStore = defineStore('dragTag', {
  state: () => ({
    dragging: false,
    draggingTag: null as RuntimeTagUnion | null,
  }),
  getters: {
    isDragging: (state) => state.dragging,
  },
  actions: {
    startDragging(tag: RuntimeTagUnion) {
      this.draggingTag = tag
      this.dragging = true
    },
    stopDragging() {
      this.dragging = false
      this.draggingTag = null
    },

    // Utility method to set drag data in dataTransfer
    setDragData(dataTransfer: DataTransfer, data: DragData) {
      dataTransfer.effectAllowed = data.type === 'tag' ? 'copy' : 'move'
      dataTransfer.setData('application/json', JSON.stringify(data))

      // Update UI state based on drag type
      if (data.type === 'tag') {
        this.startDragging(data.tag)
      }
    },

    // Utility method to get drag data from dataTransfer
    getDragData(dataTransfer: DataTransfer): DragData | null {
      try {
        const dataString = dataTransfer.getData('application/json')
        if (!dataString) return null

        const dragData = JSON.parse(dataString) as DragData

        // Validate the data structure
        if (dragData.type === 'tag' && dragData.tag) {
          return dragData
        }

        return null
      } catch (error) {
        console.warn('Failed to parse drag data:', error)
        return null
      }
    }
  },
})
