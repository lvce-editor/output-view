import type { RestoredState } from '../RestoredState/RestoredState.ts'

export const restoreState = (savedState: unknown): RestoredState => {
  const saved = savedState && typeof savedState === 'object' ? (savedState as Readonly<Record<string, unknown>>) : {}
  const { filterValue, scrollLockEnabled, selectedOption } = saved
  return {
    filterValue: typeof filterValue === 'string' ? filterValue : '',
    scrollLockEnabled: typeof scrollLockEnabled === 'boolean' && scrollLockEnabled,
    selectedOption: typeof selectedOption === 'string' ? selectedOption : '',
  }
}
