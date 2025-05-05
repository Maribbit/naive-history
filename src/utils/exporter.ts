import type { SerializedStore } from '@/types/serialize'
import { runtimeToSerialized } from './converter'
import type { RuntimeEvent, RuntimePerson, RuntimeLocation, RuntimeTag } from '@/types/runtime'

/**
 * 将运行时数据转换为可序列化的存储格式
 * @param events 事件列表
 * @param people 人物列表
 * @param locations 地点列表
 * @param tags 标签列表
 * @param createdAt 创建时间
 */
export function runtimeToSerializedStore(
  events: RuntimeEvent[],
  people: RuntimePerson[],
  locations: RuntimeLocation[],
  tags: RuntimeTag[],
  createdAt: Date | null,
): SerializedStore {
  return {
    events: events.map((event) => runtimeToSerialized(event)),
    people,
    locations,
    tags,
    createdAt: createdAt ? createdAt.getTime() : Date.now(),
  }
}

/**
 * 导出数据到JSON文件
 * @param data 要导出的数据
 * @param fileName 文件名
 */
export function exportToJsonFile(
  data: SerializedStore,
  fileName: string = 'historical-events.json',
): void {
  // 将数据转换为JSON字符串，使用2个空格进行格式化
  const jsonString = JSON.stringify(data, null, 2)

  // 创建Blob对象
  const blob = new Blob([jsonString], { type: 'application/json' })

  // 创建下载链接
  const downloadLink = document.createElement('a')
  downloadLink.href = URL.createObjectURL(blob)
  downloadLink.download = fileName

  // 模拟点击下载
  document.body.appendChild(downloadLink)
  downloadLink.click()

  // 清理
  document.body.removeChild(downloadLink)
  URL.revokeObjectURL(downloadLink.href)
}
