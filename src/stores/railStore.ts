import type { RuntimeView } from "@/types/runtime";
import { defineStore } from "pinia";
import { ref, watch } from "vue";
import { v4 } from "uuid";

export type EventRail = RuntimeView & {
  id: string
}

const RAILS_STORAGE_KEY = 'naive-history-rails';

const loadRailsFromStorage = (): EventRail[] => {
  try {
    const stored = localStorage.getItem(RAILS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn('Failed to load rails from localStorage:', error);
  }

  // Return default state if no valid data found
  return [{
    id: v4(),
    tags: [],
    tagsRelation: 'conjunctive',
  }];
};

const saveRailsToStorage = (rails: EventRail[]) => {
  try {
    localStorage.setItem(RAILS_STORAGE_KEY, JSON.stringify(rails));
  } catch (error) {
    console.error('Failed to save rails to localStorage:', error);
  }
};

export const useRailStore = defineStore('rail', () => {
  const rails = ref<EventRail[]>(loadRailsFromStorage());

  // Watch for changes and auto-save to localStorage
  watch(
    rails,
    (newRails) => {
      saveRailsToStorage(newRails);
    },
    { deep: true }
  );

  const findRailIndexById = (id: string): number => {
    return rails.value.findIndex(rail => rail.id === id);
  };

  const addRailAfter = (id: string, rail: RuntimeView = {
    tags: [],
    tagsRelation: 'conjunctive',
  }) => {
    const index = findRailIndexById(id);
    if (index < 0 || index > rails.value.length) {
      return; // Invalid index, do nothing
    }
    rails.value.splice(index + 1, 0, {
      ...rail,
      id: v4(),
    });
  };

  const addRailBefore = (id: string, rail: RuntimeView = {
    tags: [],
    tagsRelation: 'conjunctive',
  }) => {
    const index = findRailIndexById(id);
    if (index < 0 || index >= rails.value.length) {
      return; // Invalid index, do nothing
    }
    rails.value.splice(index, 0, {
      ...rail,
      id: v4(),
    });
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

  const moveRailAfter = (draggedRailId: string, targetRailId: string) => {
    const draggedIndex = findRailIndexById(draggedRailId);
    const targetIndex = findRailIndexById(targetRailId);

    if (draggedIndex < 0 || targetIndex < 0 || draggedIndex === targetIndex) {
      return; // Invalid indices or same rail
    }

    // Remove the dragged rail from its current position
    const [draggedRail] = rails.value.splice(draggedIndex, 1);

    // Calculate new target index after removal
    const newTargetIndex = draggedIndex < targetIndex ? targetIndex : targetIndex + 1;

    // Insert the dragged rail after the target
    rails.value.splice(newTargetIndex, 0, draggedRail);
  };

  const moveRailBefore = (draggedRailId: string, targetRailId: string) => {
    const draggedIndex = findRailIndexById(draggedRailId);
    const targetIndex = findRailIndexById(targetRailId);

    if (draggedIndex < 0 || targetIndex < 0 || draggedIndex === targetIndex) {
      return; // Invalid indices or same rail
    }

    // Remove the dragged rail from its current position
    const [draggedRail] = rails.value.splice(draggedIndex, 1);

    // Calculate new target index after removal
    const newTargetIndex = draggedIndex < targetIndex ? targetIndex - 1 : targetIndex;

    // Insert the dragged rail before the target
    rails.value.splice(newTargetIndex, 0, draggedRail);
  };

  const resetRails = () => {
    rails.value = [{
      id: v4(),
      tags: [],
      tagsRelation: 'conjunctive',
    }];
    saveRailsToStorage(rails.value);
  };

  return {
    rails,
    addRailAfter,
    addRailBefore,
    updateRail,
    removeRail,
    moveRailAfter,
    moveRailBefore,
    resetRails,
  };
})
