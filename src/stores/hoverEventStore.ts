import type { RuntimeEvent } from "@/types/runtime";
import { defineStore } from "pinia";

export const useHoverEventStore = defineStore('hoverEvent', {
  state: () => ({ hoveringEvent: null as RuntimeEvent | null}),
  getters: {
    isHovering: (state) => state.hoveringEvent !== null,
  },
  actions: {
    startHovering(event: RuntimeEvent) {
      this.hoveringEvent = event;
    },
    stopHovering() {
      this.hoveringEvent = null;
    },
  },
})
