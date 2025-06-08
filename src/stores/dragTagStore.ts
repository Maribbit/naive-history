import type { RuntimeTagUnion } from "@/types/runtime"
import { defineStore } from "pinia"

export const useDragTagStore = defineStore('dragTag', {
  state: () => ({ dragging: false, draggingTag: null as RuntimeTagUnion | null }),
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
    }
  },
})
