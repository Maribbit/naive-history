import type { RuntimeView } from "@/types/runtime";
import { defineStore } from "pinia";
import { ref, watch } from "vue";
import { v4 } from "uuid";
import { useTagStore } from "./tagStore";
import recommendRails from "@/data/recommend-rails.json";

export type EventRail = RuntimeView & {
  id: string
}

// 简化的存储格式，只保存 tag ID
type StoredRail = {
  id: string;
  tagIds: string[];
  tagsRelation: 'disjunctive' | 'conjunctive';
}

const RAILS_STORAGE_KEY = 'naive-history-rails';

const loadRailsFromStorage = (tagStore?: ReturnType<typeof useTagStore>): EventRail[] => {
  try {
    const stored = localStorage.getItem(RAILS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // 如果没有传入 tagStore 或者 tagStore 还没有数据，返回默认状态
        if (!tagStore || tagStore.allTags.length === 0) {
          return getDefaultRails();
        }

        // 将简化格式转换回完整格式
        return parsed.map((storedRail: StoredRail) => ({
          id: storedRail.id,
          tags: storedRail.tagIds
            .map(tagId => tagStore.findTagById(tagId))
            .filter((tag): tag is NonNullable<typeof tag> => tag !== undefined),
          tagsRelation: storedRail.tagsRelation,
        }));
      }
    }
  } catch (error) {
    console.warn('Failed to load rails from localStorage:', error);
  }

  // Return default state if no valid data found
  return getDefaultRails();
};

const getDefaultRails = (): EventRail[] => {
  // 使用推荐的 rails 配置作为默认状态
  return (recommendRails as StoredRail[]).map((rail: StoredRail) => ({
    id: rail.id,
    tags: [], // 初始时 tags 为空，等 tagStore 加载完成后会重新加载
    tagsRelation: rail.tagsRelation,
  }));
};

const saveRailsToStorage = (rails: EventRail[]) => {
  try {
    // 转换为简化格式进行存储
    const storedRails: StoredRail[] = rails.map(rail => ({
      id: rail.id,
      tagIds: rail.tags.map(tag => tag.id),
      tagsRelation: rail.tagsRelation,
    }));

    localStorage.setItem(RAILS_STORAGE_KEY, JSON.stringify(storedRails));
  } catch (error) {
    console.error('Failed to save rails to localStorage:', error);
  }
};

export const useRailStore = defineStore('rail', () => {
  const tagStore = useTagStore();
  const rails = ref<EventRail[]>(loadRailsFromStorage()); // 初始加载默认状态

  // 当 tagStore 有数据时，重新加载 rails
  watch(
    () => tagStore.allTags.length,
    (newLength, oldLength) => {
      // 当 tags 从 0 变为有数据时，重新加载 rails
      if (oldLength === 0 && newLength > 0) {
        const stored = localStorage.getItem(RAILS_STORAGE_KEY);
        let railsToLoad: StoredRail[];

        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              railsToLoad = parsed;
            } else {
              railsToLoad = recommendRails as StoredRail[];
            }
          } catch {
            railsToLoad = recommendRails as StoredRail[];
          }
        } else {
          railsToLoad = recommendRails as StoredRail[];
        }

        // 将简化格式转换回完整格式
        const loadedRails = railsToLoad.map((storedRail: StoredRail) => ({
          id: storedRail.id,
          tags: storedRail.tagIds
            .map(tagId => tagStore.findTagById(tagId))
            .filter((tag): tag is NonNullable<typeof tag> => tag !== undefined),
          tagsRelation: storedRail.tagsRelation,
        }));

        rails.value = loadedRails;
      }
    }
  );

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
    localStorage.removeItem(RAILS_STORAGE_KEY);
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
