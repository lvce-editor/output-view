import * as ExtensionOutputRevisions from '../ExtensionOutputRevisions/ExtensionOutputRevisions.ts'
import * as OutputStates from '../OutputStates/OutputStates.ts'
import { refreshOutdatedOutput } from '../RefreshOutdatedOutput/RefreshOutdatedOutput.ts'

export const handleExtensionOutputChange = async (uri: string, applicationId?: string): Promise<void> => {
  ExtensionOutputRevisions.increment(uri, applicationId)
  await Promise.all(OutputStates.getKeys().map(refreshOutdatedOutput))
}
