import type { RuntimeEvent, RuntimeTagUnion } from '@/types/runtime';
import { defineStore } from 'pinia';

export const useDrawerStore = defineStore('drawer', {
  state: () => ({
    showEditTagDrawer: false,
    showEditEventDrawer: false,
    editingTag: null as RuntimeTagUnion | null,
    editingEvent: null as RuntimeEvent | null,
  }),
  actions: {
    openTagDrawer(tag?: RuntimeTagUnion) {
      this.editingTag = tag || null;
      this.showEditEventDrawer = false;
      this.showEditTagDrawer = true;
    },
    openEventDrawer(event?: RuntimeEvent) {
      this.editingEvent = event || null;
      this.showEditTagDrawer = false;
      this.showEditEventDrawer = true;
    },
  }
});
