import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useDeviceStore = defineStore('device', () => {
  // 设备检测状态（静态，初始化时确定）
  const isInitialized = ref(false)
  const userAgent = ref('')
  const initialScreenWidth = ref(0)
  const initialScreenHeight = ref(0)
  const hasTouchScreen = ref(false)

  // 初始化设备信息（只在应用启动时执行一次）
  const initializeDevice = () => {
    if (typeof window !== 'undefined') {
      userAgent.value = navigator.userAgent.toLowerCase()
      initialScreenWidth.value = window.innerWidth
      initialScreenHeight.value = window.innerHeight
      hasTouchScreen.value = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      isInitialized.value = true
    }
  }

  // 检测是否为手机设备（基于初始屏幕尺寸）
  const isMobile = computed(() => {
    if (!isInitialized.value) return false

    const mobileKeywords = [
      'mobile',
      'android',
      'iphone',
      'ipod',
      'blackberry',
      'windows phone',
      'opera mini'
    ]

    const hasMobileKeyword = mobileKeywords.some(keyword =>
      userAgent.value.includes(keyword)
    )

    // 手机设备：宽度小于480px 或者有移动设备关键词且宽度小于768px
    const isSmallScreen = initialScreenWidth.value < 480
    const isMobileSizeScreen = initialScreenWidth.value < 768 && hasMobileKeyword

    return hasMobileKeyword || isSmallScreen || isMobileSizeScreen
  })

  // 检测是否为平板设备（基于初始屏幕尺寸）
  const isTablet = computed(() => {
    if (!isInitialized.value) return false

    const tabletKeywords = ['ipad', 'tablet']
    const hasTabletKeyword = tabletKeywords.some(keyword =>
      userAgent.value.includes(keyword)
    )

    // 平板设备：有平板关键词，或者屏幕宽度在480-1024px之间且支持触摸
    const isTabletSizeScreen = initialScreenWidth.value >= 480 &&
                               initialScreenWidth.value <= 1024 &&
                               hasTouchScreen.value

    // 排除手机设备
    return (hasTabletKeyword || isTabletSizeScreen) && !isMobile.value
  })

  // 检测是否为桌面设备
  const isDesktop = computed(() => {
    return isInitialized.value && !isMobile.value && !isTablet.value
  })

  // 检测是否为移动设备（手机或平板）
  const isMobileDevice = computed(() => {
    return isMobile.value || isTablet.value
  })

  return {
    // 状态
    isInitialized,
    userAgent,
    initialScreenWidth,
    initialScreenHeight,
    hasTouchScreen,

    // 计算属性
    isMobile,
    isTablet,
    isDesktop,
    isMobileDevice,

    // 方法
    initializeDevice,
  }
})
