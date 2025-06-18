import { ref, onMounted, onUnmounted } from 'vue'

/**
 * 使用 Intersection Observer 监听元素的可见性
 * @param options Intersection Observer 选项
 * @returns 可见元素的索引集合和注册函数
 */
export function useIntersectionObserver(options: IntersectionObserverInit = {}) {
  // 存储可见元素的索引
  const visibleIndices = ref(new Set<number>())

  // 存储元素到索引的映射
  const elementIndexMap = new WeakMap<Element, number>()

  let observer: IntersectionObserver | null = null

  const defaultOptions: IntersectionObserverInit = {
    threshold: [0, 0.1, 1], // 检测部分可见和完全可见
    rootMargin: '0px',
    ...options,
  }

  onMounted(() => {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const index = elementIndexMap.get(entry.target)
        if (index !== undefined) {
          if (entry.isIntersecting) {
            visibleIndices.value.add(index)
          } else {
            visibleIndices.value.delete(index)
          }
        }
      })
    }, defaultOptions)
  })

  onUnmounted(() => {
    if (observer) {
      observer.disconnect()
    }
  })

  /**
   * 注册需要观察的元素
   * @param element 要观察的元素
   * @param index 元素对应的索引
   */
  const observe = (element: Element, index: number) => {
    if (observer) {
      elementIndexMap.set(element, index)
      observer.observe(element)
    }
  }

  /**
   * 取消观察元素
   * @param element 要取消观察的元素
   */
  const unobserve = (element: Element) => {
    if (observer) {
      observer.unobserve(element)
      elementIndexMap.delete(element)
    }
  }

  return {
    visibleIndices,
    observe,
    unobserve,
  }
}
