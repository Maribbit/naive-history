import type { RuntimeTagUnion } from "@/types/runtime"
import { defineStore } from "pinia"

// Define the drag data structure types
export interface TagDragData {
  type: 'tag'
  tag: RuntimeTagUnion
}

export interface RailDragData {
  type: 'rail'
  railId: string
  railTags: RuntimeTagUnion[]
  tagsRelation: 'conjunctive' | 'disjunctive'
}

export type DragData = TagDragData | RailDragData
// Future drag types can be added here, e.g.:
// export interface EventDragData { type: 'event', event: RuntimeEvent }
// export type DragData = TagDragData | RailDragData | EventDragData

export const useDragTagStore = defineStore('dragTag', {
  state: () => ({
    dragging: false,
    dragType: null as 'tag' | 'rail' | null,
    // Keep draggingTag for UI feedback only (like showing what's being dragged)
    draggingTag: null as RuntimeTagUnion | null,
    // Keep draggingRail for UI feedback when dragging rails
    draggingRailId: null as string | null
  }),
  getters: {
    isDragging: (state) => state.dragging,
    isDraggingTag: (state) => state.dragging && state.dragType === 'tag',
    isDraggingRail: (state) => state.dragging && state.dragType === 'rail',
  },
  actions: {
    startDragging(tag: RuntimeTagUnion) {
      this.draggingTag = tag
      this.dragType = 'tag'
      this.dragging = true
    },
    startDraggingRail(railId: string) {
      this.draggingRailId = railId
      this.dragType = 'rail'
      this.dragging = true
    },
    stopDragging() {
      this.dragging = false
      this.dragType = null
      this.draggingTag = null
      this.draggingRailId = null
    },

    // Utility method to set drag data in dataTransfer
    setDragData(dataTransfer: DataTransfer, data: DragData) {
      dataTransfer.effectAllowed = data.type === 'tag' ? 'copy' : 'move'
      dataTransfer.setData('application/json', JSON.stringify(data))

      // Update UI state based on drag type
      if (data.type === 'tag') {
        this.startDragging(data.tag)
      } else if (data.type === 'rail') {
        this.startDraggingRail(data.railId)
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
        if (dragData.type === 'rail' && dragData.railId) {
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
