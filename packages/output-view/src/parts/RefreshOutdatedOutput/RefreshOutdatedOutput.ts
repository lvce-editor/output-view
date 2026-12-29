import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { Option } from '../Option/Option.ts'
import type { OutputState } from '../OutputState/OutputState.ts'
import * as ExtensionOutputRevisions from '../ExtensionOutputRevisions/ExtensionOutputRevisions.ts'
import { filterItems } from '../FilterItems/FilterItems.ts'
import { isExtensionOutputUri } from '../IsExtensionOutputUri/IsExtensionOutputUri.ts'
import { loadLines } from '../LoadLines/LoadLines.ts'
import * as OutputStates from '../OutputStates/OutputStates.ts'

const refreshing = new Set<number>()

const getOutdatedOption = (state: OutputState): Option | undefined => {
  const { applicationId, options, outputRevision, selectedOption } = state
  const option = options.find((option) => option.id === selectedOption)
  if (!option || !isExtensionOutputUri(option.uri) || ExtensionOutputRevisions.get(option.uri, applicationId) === outputRevision) {
    return undefined
  }
  return option
}

const refreshOnce = async (uid: number): Promise<boolean> => {
  const state = OutputStates.find(uid)?.newState
  const option = state && getOutdatedOption(state)
  if (!option) {
    return false
  }
  const { applicationId } = state
  const { code, error, lines, revision } = await loadLines(option.uri, option.parseLinks, applicationId)
  const latest = OutputStates.find(uid)
  if (!latest) {
    return false
  }
  const { newState, oldState } = latest
  // While reading, another channel can be selected or newer lines can be loaded.
  if (newState.selectedOption !== option.id || newState.outputRevision > revision) {
    return true
  }
  OutputStates.set(uid, oldState, {
    ...newState,
    error,
    errorCode: code,
    filteredItems: filterItems(lines, newState.filterValue),
    listItems: lines,
    outputRevision: revision,
  })
  await RendererWorker.invoke('Viewlet.requestRender', uid)
  return true
}

// Changes that arrive during a refresh are picked up by the next iteration, so
// a burst of writes doesn't read the whole channel once per write.
export const refreshOutdatedOutput = async (uid: number): Promise<void> => {
  if (refreshing.has(uid)) {
    return
  }
  refreshing.add(uid)
  try {
    while (await refreshOnce(uid)) {
      // continue until the view is up to date
    }
  } catch {
    // the view can be closed while it is refreshed
  } finally {
    refreshing.delete(uid)
  }
}
