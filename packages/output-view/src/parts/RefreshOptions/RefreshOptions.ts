import type { OutputState } from '../OutputState/OutputState.ts'
import { createWatchId } from '../CreateWatchId/CreateWatchId.ts'
import { filterItems } from '../FilterItems/FilterItems.ts'
import { isExtensionOutputUri } from '../IsExtensionOutputUri/IsExtensionOutputUri.ts'
import { loadLines } from '../LoadLines/LoadLines.ts'
import { loadOptions } from '../LoadOptions/LoadOptions.ts'
import { setupChangeListener } from '../SetupChangeListener/SetupChangeListener.ts'

export const refreshOptions = async (state: OutputState): Promise<OutputState> => {
  const { applicationId, filterValue, platform, selectedOption, watchId } = state
  const options = await loadOptions(platform, applicationId)
  const option = options.find((option) => option.id === selectedOption) || options.at(0)
  if (!option) {
    await setupChangeListener(watchId, 0, '')
    return {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry.wrapCommand, which only passes the captured state; moving to a latest-state API is a separate refactor
      ...state,
      error: '',
      errorCode: 0,
      filteredItems: [],
      listItems: [],
      options,
      selectedOption: '',
      watchId: 0,
    }
  }
  if (option.id === selectedOption) {
    return {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry.wrapCommand, which only passes the captured state; moving to a latest-state API is a separate refactor
      ...state,
      options,
    }
  }
  const { code, error, lines, revision } = await loadLines(option.uri, option.parseLinks, applicationId)
  const filteredItems = filterItems(lines, filterValue)
  const newWatchId = isExtensionOutputUri(option.uri) ? 0 : createWatchId()
  await setupChangeListener(watchId, newWatchId, option.uri)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry.wrapCommand, which only passes the captured state; moving to a latest-state API is a separate refactor
    ...state,
    error,
    errorCode: code,
    filteredItems,
    listItems: lines,
    options,
    outputRevision: revision,
    selectedOption: option.id,
    watchId: newWatchId,
  }
}
