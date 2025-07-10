import type { RuntimeView } from "@/types/runtime";
import { defineStore } from "pinia";
import { ref } from "vue";
import { v4 } from "uuid";

export type EventRail = RuntimeView & {
  id: string
}

export const useRailStore = defineStore('rail', () => {
  const rails = ref<EventRail[]>([{
    id: v4(),
    tags: [],
    tagsRelation: 'disjunctive',
  }]);

  const findRailIndexById = (id: string): number => {
    return rails.value.findIndex(rail => rail.id === id);
  };

  const addRailAfter = (id: string, rail: RuntimeView) => {
    const index = findRailIndexById(id);
    if (index < 0 || index > rails.value.length) {
      return; // Invalid index, do nothing
    }
    rails.value.splice(index + 1, 0, {
      ...rail,
      id: v4(),
    });
  };

  const addRailBefore = (id: string, rail: RuntimeView) => {
    const index = findRailIndexById(id);
    if (index < 0 || index >= rails.value.length) {
      return; // Invalid index, do nothing
    }
    rails.value.splice(index, 0, {
      ...rail,
      id: v4(),
    });
  };

  const moveRailForward = (id: string) => {
    const index = findRailIndexById(id);
    if (index < 0 || index >= rails.value.length - 1) {
      return; // Invalid index, do nothing
    }
    const rail = rails.value[index];
    rails.value.splice(index, 1);
    rails.value.splice(index + 1, 0, rail);
  };

  const moveRailBackward = (id: string) => {
    const index = findRailIndexById(id);
    if (index < 1 || index >= rails.value.length) {
      return; // Invalid index, do nothing
    }
    const rail = rails.value[index];
    rails.value.splice(index, 1);
    rails.value.splice(index - 1, 0, rail);
  };

  const updateRail = (id: string, rail: Partial<EventRail>) => {
    const index = findRailIndexById(id);
    if (index >= 0 && index < rails.value.length) {
      Object.assign(rails.value[index], rail);
    }
  };

  const removeRail = (id: string) => {
    const index = findRailIndexById(id);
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
    moveRailForward,
    moveRailBackward,
  };
})
