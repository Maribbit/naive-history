import type { AbstractEvent, AbstractTag } from "./abstract"

export type Language = 'zhCN' | 'enUS'

export type LocalizedString = {
  [key in Language]?: string
}

export interface Tag extends AbstractTag<LocalizedString> {
  id: string
}
export interface Event<TDate> extends AbstractEvent<LocalizedString, TDate> {
  id: string
  date: TDate
}
