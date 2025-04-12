export interface Tag {
  // 全局唯一ID
  id: string
  // 标签名称
  name: string
  // 标签颜色
  color: string
}

export type Participant = Tag

export type Location = Tag

export interface Event<TDate> {
  // 全局唯一ID
  id: string
  // 事件日期
  date: TDate
  // 事件标题
  title: string
  // 事件描述
  description: string
}
