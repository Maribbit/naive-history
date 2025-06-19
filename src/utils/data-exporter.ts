import type { SerializedEvent, SerializedPerson, SerializedStore } from '@/types/serialize'
import type { RuntimeEvent, RuntimePerson, RuntimeTagUnion } from '@/types/runtime'

/**
 * 将运行时数据转换为可序列化的存储格式
 * @param events 事件列表
 * @param people 人物列表
 * @param tags 标签列表
 * @param createdAt 创建时间
 */
export function runtimeToSerializedStore(
  events: RuntimeEvent[],
  tags: RuntimeTagUnion[],
): SerializedStore {
  const { tagRelatedEventsMap, personRelatedEventsMap } = createTagRelatedEventsMap(events)
  return {
    events: events.map((event) => runtimeToSerialized(event)),
    people: tags.filter(tag => tag.type === "person").map(runtimePersonToSerialized).map(person => ({
      ...person,
      events: personRelatedEventsMap.get(person.id) ?? [],
    })),
    tags: tags.filter(tag => tag.type === "tag").map(tag => ({
      ...tag,
      events: tagRelatedEventsMap.get(tag.id) ?? [],
    })),
    createdAt: Date.now(),
  }
}

function createTagRelatedEventsMap(
  events: RuntimeEvent[],
): { tagRelatedEventsMap: Map<string, string[]>; personRelatedEventsMap: Map<string, string[]> } {
  const tagRelatedEventsMap = new Map<string, string[]>()
  const personRelatedEventsMap = new Map<string, string[]>()
  for (const event of events) {
    for (const tag of event.tags) {
      if (!tagRelatedEventsMap.has(tag.id)) {
        tagRelatedEventsMap.set(tag.id, [])
      }
      tagRelatedEventsMap.get(tag.id)?.push(event.id)
    }
    for (const person of event.participants) {
      if (!personRelatedEventsMap.has(person.id)) {
        personRelatedEventsMap.set(person.id, [])
      }
      personRelatedEventsMap.get(person.id)?.push(event.id)
    }
  }
  return { tagRelatedEventsMap, personRelatedEventsMap }
}


/**
 * 将运行时事件转换为序列化事件
 */
function runtimeToSerialized(event: RuntimeEvent): SerializedEvent {
  return {
    id: event.id,
    date: event.date.toString(),
    title: event.title,
    description: event.description,
  }
}


function runtimePersonToSerialized(
  person: RuntimePerson,
): SerializedPerson {
  return {
    id: person.id,
    name: person.name,
    color: person.color,
    description: person.description,
    birth: person.birth?.toString(),
    death: person.death?.toString(),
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
