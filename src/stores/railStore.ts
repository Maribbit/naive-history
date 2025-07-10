import type { RuntimeView } from "@/types/runtime";
import { defineStore } from "pinia";
import { ref } from "vue";

export type EventRail = RuntimeView

export const useRailStore = defineStore('rail', () => {
  const rails = ref<EventRail[]>([{
    tags: [],
    tagsRelation: 'disjunctive',
  }]);

  const addRailAfter = (index: number, rail: EventRail) => {
    if (index < 0 || index > rails.value.length) {
      throw new Error('Invalid index');
    }
    rails.value.splice(index + 1, 0, rail);
  };

  const addRailBefore = (index: number, rail: EventRail) => {
    if (index < 0 || index >= rails.value.length) {
      throw new Error('Invalid index');
    }
    rails.value.splice(index, 0, rail);
  };

  const updateRail = (index: number, rail: Partial<EventRail>) => {
    if (index >= 0 && index < rails.value.length) {
      Object.assign(rails.value[index], rail);
    }
  };

  const removeRail = (index: number) => {
    if (index >= 0 && index < rails.value.length) {
      rails.value.splice(index, 1);
    }
  };

  return {
    rails,
    addRailAfter,
    addRailBefore,
    updateRail,
    removeRail,
  };
})
