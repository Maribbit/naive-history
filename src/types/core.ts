export type Language = 'zhCN' | 'enUS'

export type LocalizedString = {
  [key in Language]?: string
}

export interface Tag {
  // 全局唯一ID
  id: string
  // 标签名称
  name: LocalizedString
  // 标签颜色
  color: string
  // 标签描述
  description?: LocalizedString
}

export interface Person<TDate> extends Tag {
  // 生日
  birth?: TDate
  // 逝世日期
  death?: TDate
}

export interface Event<TDate> {
  // 全局唯一ID
  id: string
  // 事件日期
  date: TDate
  // 事件标题
  title: LocalizedString
  // 事件描述
  description: LocalizedString
}
