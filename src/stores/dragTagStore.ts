import { defineStore } from "pinia"

export const useDragTagStore = defineStore('dragTag', {
  state: () => ({ dragging: false }),
  getters: {
    isDragging: (state) => state.dragging,
  },
  actions: {
    startDragging() {
      this.dragging = true
    },
    stopDragging() {
      this.dragging = false
    }
  },
})