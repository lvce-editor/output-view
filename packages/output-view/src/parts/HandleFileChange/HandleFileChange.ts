import { RendererWorker } from '@lvce-editor/rpc-registry'
import * as OutputStates from '../OutputStates/OutputStates.ts'

export const handleFileChange = async (watchId: number): Promise<void> => {
  const keys = OutputStates.getKeys()
  const matchingKeys = keys.filter((key) => OutputStates.get(key).newState.watchId === watchId)
  await Promise.all(matchingKeys.map(() => RendererWorker.invoke('Output.refresh')))
}
