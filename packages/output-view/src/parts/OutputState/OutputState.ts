import type { ActionButton } from '../ActionButton/ActionButton.ts'
import type { Line } from '../Line/Line.ts'
import type { Option } from '../Option/Option.ts'

export interface OutputState {
  readonly applicationId?: string
  readonly buttons: readonly ActionButton[]
  readonly collapsedUris: readonly string[]
  readonly deltaY: number
  readonly error: string
  readonly errorCode: number
  readonly filteredItems: readonly Line[]
  readonly filterValue: string
  readonly finalDeltaY: number
  readonly focusedIndex: number
  readonly followOutput: boolean
  readonly handleOffset: number
  readonly height: number
  readonly inputSource: number
  readonly itemHeight: number
  readonly listItems: readonly Line[]
  readonly logLevel: number
  readonly maxLineY: number
  readonly message: string
  readonly minLineY: number
  readonly options: readonly Option[]
  readonly outputRevision: number
  readonly parentId: number
  readonly platform: number
  readonly scrollBarActive: boolean
  readonly scrollBarHeight: number
  readonly scrollLockEnabled: boolean
  readonly selectedOption: string
  readonly smallWidthBreakPoint: number
  readonly uid: number
  readonly uri: string
  readonly watchId: number
  readonly width: number
  readonly workspaceUri: string
  readonly x: number
  readonly y: number
}
