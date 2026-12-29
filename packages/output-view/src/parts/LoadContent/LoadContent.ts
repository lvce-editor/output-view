import type { Option } from '../Option/Option.ts'
import type { OutputState } from '../OutputState/OutputState.ts'
import { createWatchId } from '../CreateWatchId/CreateWatchId.ts'
import { filterItems } from '../FilterItems/FilterItems.ts'
import { getSelectedItem } from '../GetSelectedItem/GetSelectedItem.ts'
import * as InputSource from '../InputSource/InputSource.ts'
import { isExtensionOutputUri } from '../IsExtensionOutputUri/IsExtensionOutputUri.ts'
import { loadButtons } from '../LoadButtons/LoadButtons.ts'
import { loadLines } from '../LoadLines/LoadLines.ts'
import { loadOptions } from '../LoadOptions/LoadOptions.ts'
import { restoreState } from '../RestoreState/RestoreState.ts'
import { setupChangeListener } from '../SetupChangeListener/SetupChangeListener.ts'

const isString = (value: unknown): value is string => {
  return typeof value === 'string'
}

const getSavedCollapsedUris = (savedState: unknown): readonly string[] => {
  if (
    savedState &&
    typeof savedState === 'object' &&
    'collapsedUris' in savedState &&
    Array.isArray(savedState.collapsedUris) &&
    savedState.collapsedUris.every(isString)
  ) {
    return savedState.collapsedUris
  }
  return []
}

const getMatchingOpen = (options: readonly Option[], id: string): Option | undefined => {
  return options.find((option) => option.id === id) || options[0]
}

export const loadContent = async (state: OutputState, savedState: unknown): Promise<OutputState> => {
  const { applicationId, platform, uri: requestedChannel, watchId } = state
  const collapsedUris = getSavedCollapsedUris(savedState)
  const { filterValue, scrollLockEnabled, selectedOption } = restoreState(savedState)
  const selectedId = getSelectedItem(requestedChannel || selectedOption, platform)
  const options = await loadOptions(platform, applicationId)
  const option = getMatchingOpen(options, selectedId)
  if (!option) {
    await setupChangeListener(watchId, 0, '')
    const buttons = loadButtons()
    return {
      ...state,
      buttons,
      collapsedUris,
      error: '',
      errorCode: 0,
      filteredItems: [],
      filterValue,
      listItems: [],
      options,
      scrollLockEnabled,
      selectedOption: '',
      watchId: 0,
    }
  }
  const { uri } = option
  const { code, error, lines, revision } = await loadLines(uri, option.parseLinks, applicationId)
  const filteredItems = filterItems(lines, filterValue)
  const newWatchId = isExtensionOutputUri(uri) ? 0 : createWatchId()
  await setupChangeListener(watchId, newWatchId, uri)
  const buttons = loadButtons()
  return {
    ...state,
    buttons,
    collapsedUris,
    error,
    errorCode: code,
    filteredItems,
    filterValue,
    inputSource: InputSource.Script,
    listItems: lines,
    options,
    outputRevision: revision,
    scrollLockEnabled,
    selectedOption: option.id,
    watchId: newWatchId,
  }
}
