import type { OutputState } from '../OutputState/OutputState.ts'
import { filterItems } from '../FilterItems/FilterItems.ts'
import { loadLines } from '../LoadLines/LoadLines.ts'

export const refresh = async (state: OutputState): Promise<OutputState> => {
  const { applicationId, filterValue, options, selectedOption } = state
  const matchingOption = options.find((option) => option.id === selectedOption)
  if (!matchingOption) {
    return state
  }
  const { code, error, lines, revision } = await loadLines(matchingOption.uri, matchingOption.parseLinks, applicationId)
  const filteredItems = filterItems(lines, filterValue)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry.wrapCommand, which only passes the captured state; moving to a latest-state API is a separate refactor
    ...state,
    error,
    errorCode: code,
    filteredItems,
    listItems: lines,
    outputRevision: revision,
  }
}
