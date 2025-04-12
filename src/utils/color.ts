/**
 * 颜色工具函数
 * 提供颜色计算、转换和对比度分析等功能
 */

/**
 * 计算颜色的亮度值
 * 使用加权平均法计算颜色的感知亮度
 * 公式：Y = 0.299R + 0.587G + 0.114B
 * 其中 R、G、B 是颜色的红、绿、蓝分量
 * 这个公式考虑了人眼对不同颜色的敏感度：
 * - 人眼对绿色最敏感（权重0.587）
 * - 对红色次之（权重0.299）
 * - 对蓝色最不敏感（权重0.114）
 *
 * @param hexColor 十六进制颜色值（如 '#FF0000'）
 * @returns 亮度值（0-255）
 */
export function calculateBrightness(hexColor: string): number {
  // 移除 # 符号
  const hex = hexColor.replace('#', '')

  // 解析RGB分量
  const r = parseInt(hex.substr(0, 2), 16)
  const g = parseInt(hex.substr(2, 2), 16)
  const b = parseInt(hex.substr(4, 2), 16)

  // 计算加权亮度
  return (r * 299 + g * 587 + b * 114) / 1000
}

/**
 * 根据背景颜色确定最佳文本颜色
 * 使用亮度阈值（128）来决定使用黑色还是白色文本
 * 这个阈值是基于人眼对明暗的感知特性：
 * - 亮度 > 128：使用黑色文本（#000000）
 * - 亮度 <= 128：使用白色文本（#FFFFFF）
 *
 * @param backgroundColor 背景颜色（十六进制）
 * @returns 最佳文本颜色（十六进制）
 */
export function getOptimalTextColor(backgroundColor: string): string {
  const brightness = calculateBrightness(backgroundColor)
  return brightness > 128 ? '#000000' : '#FFFFFF'
}

/**
 * 生成 NaiveUI 标签颜色对象
 * 根据基础颜色自动计算最佳文本颜色
 * 返回符合 NaiveUI 标签组件要求的颜色配置对象
 *
 * @param baseColor 基础颜色（十六进制）
 * @returns NaiveUI 颜色配置对象
 */
export function generateTagColorObject(baseColor: string | undefined): {
  color?: string
  textColor?: string
} {
  if (!baseColor) {
    return {
      color: '#808080', // 默认灰色
      textColor: '#FFFFFF', // 灰色背景使用白色文字
    }
  }

  return {
    color: baseColor,
    textColor: getOptimalTextColor(baseColor),
  }
}
