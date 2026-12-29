import type { OutputState } from '../OutputState/OutputState.ts'
import { createWatchId } from '../CreateWatchId/CreateWatchId.ts'
import { filterItems } from '../FilterItems/FilterItems.ts'
import { isExtensionOutputUri } from '../IsExtensionOutputUri/IsExtensionOutputUri.ts'
import { loadLines } from '../LoadLines/LoadLines.ts'
import { setupChangeListener } from '../SetupChangeListener/SetupChangeListener.ts'

export const selectChannel = async (state: OutputState, id: string): Promise<OutputState> => {
  const { applicationId, filterValue, options, watchId } = state
  const matchingOption = options.find((option) => option.id === id)
  if (!matchingOption) {
    return state
  }
  // TODO potential race condition when switching output channels fast
  const { code, error, lines, revision } = await loadLines(matchingOption.uri, matchingOption.parseLinks, applicationId)

  // TODO memory leak and race condition, need to dispose file watcher of previous uri
  const newWatchId = isExtensionOutputUri(matchingOption.uri) ? 0 : createWatchId()
  await setupChangeListener(watchId, newWatchId, matchingOption.uri)

  const filteredItems = filterItems(lines, filterValue)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry.wrapCommand, which only passes the captured state; moving to a latest-state API is a separate refactor
    ...state,
    error,
    errorCode: code,
    filteredItems,
    listItems: lines,
    outputRevision: revision,
    selectedOption: id,
    watchId: newWatchId,
  }
}
