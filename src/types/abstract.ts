export interface AbstractTag<TString> {
  // 标签名称
  name: TString
  // 标签颜色
  color: string
  // 标签描述
  description?: TString
}

export interface AbstractEvent<TString, TDate> {
  // 事件日期
  date: TDate
  // 事件标题
  title: TString
  // 事件描述
  description: TString
}
