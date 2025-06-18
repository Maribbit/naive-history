import { ref, onMounted, onUnmounted, type Ref } from 'vue'

export interface ElementSize {
  width: number
  height: number
}

/**
 * 响应式地获取DOM元素的尺寸
 * @param elementRef DOM元素的模板引用
 * @param options 配置选项
 * @returns 包含width和height的响应式对象
 */
export function useElementSize(
  elementRef: Ref<HTMLElement | SVGElement | undefined>,
  options: {
    /** 是否监听窗口大小变化 */
    listenResize?: boolean
    /** 是否使用ResizeObserver进行更精确的监听 */
    useResizeObserver?: boolean
  } = {}
) {
  const { listenResize = true, useResizeObserver = true } = options

  const width = ref(0)
  const height = ref(0)

  // 更新元素尺寸的函数
  const updateSize = () => {
    if (elementRef.value) {
      const rect = elementRef.value.getBoundingClientRect()
      width.value = rect.width
      height.value = rect.height
    }
  }

  let resizeObserver: ResizeObserver | null = null

  onMounted(() => {
    // 初始化时更新一次
    updateSize()

    // 优先使用 ResizeObserver，它能更精确地监听元素尺寸变化
    if (useResizeObserver && window.ResizeObserver && elementRef.value) {
      resizeObserver = new ResizeObserver(() => {
        updateSize()
      })
      resizeObserver.observe(elementRef.value)
    } else if (listenResize) {
      // 降级到监听 window resize 事件
      window.addEventListener('resize', updateSize)
    }
  })

  onUnmounted(() => {
    // 清理监听器
    if (resizeObserver) {
      resizeObserver.disconnect()
    } else if (listenResize) {
      window.removeEventListener('resize', updateSize)
    }
  })

  return {
    width,
    height,
    updateSize,
  }
}

/**
 * 仅获取元素高度的简化版本
 */
export function useElementHeight(elementRef: Ref<HTMLElement | SVGElement | undefined>) {
  const { height } = useElementSize(elementRef)
  return height
}

/**
 * 仅获取元素宽度的简化版本
 */
export function useElementWidth(elementRef: Ref<HTMLElement | SVGElement | undefined>) {
  const { width } = useElementSize(elementRef)
  return width
}
