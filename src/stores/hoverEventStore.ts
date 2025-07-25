import type { RuntimeEvent } from "@/types/runtime";
import { defineStore } from "pinia";

export const useHoverEventStore = defineStore('hoverEvent', {
  state: () => ({
    hoveringEvent: null as RuntimeEvent | null,
    hoveringSync: false,
    shouldScrollToEvent: false,
    isScrolling: false,
  }),
  getters: {
    isHovering: (state) => state.hoveringEvent !== null,
    isSyncHovering: (state) => state.hoveringSync,
  },
  actions: {
    startHovering(event: RuntimeEvent) {
      this.hoveringEvent = event;
    },
    stopHovering() {
      this.hoveringEvent = null;
    },
    startSyncHovering() {
      this.hoveringSync = true;
    },
    stopSyncHovering() {
      this.hoveringSync = false;
    },
    triggerScrollToEvent() {
      this.shouldScrollToEvent = true;
    },
    resetScrollToEvent() {
      this.shouldScrollToEvent = false;
    },
    setScrolling(isScrolling: boolean) {
      this.isScrolling = isScrolling;
    },
  },
})
