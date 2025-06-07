import { defineStore } from 'pinia';

export const useDrawerStore = defineStore('drawer', {
  state: () => ({
    showEditTagDrawer: false,
    showEditEventDrawer: false,
  }),
  actions: {
    openTagDrawer() {
      this.showEditEventDrawer = false;
      this.showEditTagDrawer = true;
    },
    openEventDrawer() {
      this.showEditTagDrawer = false;
      this.showEditEventDrawer = true;
    },
  }
});
