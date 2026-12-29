import type { OutputState } from '../OutputState/OutputState.ts'
import * as OutputStates from '../OutputStates/OutputStates.ts'
import { refreshOutdatedOutput } from '../RefreshOutdatedOutput/RefreshOutdatedOutput.ts'

type Command<Args extends readonly unknown[]> = (state: OutputState, ...args: Args) => OutputState | Promise<OutputState>

// A command that reads or awaits something can commit lines from before a change
// that was reported in the meantime, so check again once its state is stored.
export const wrapCommand = <Args extends readonly unknown[]>(command: Command<Args>): ((uid: number, ...args: Args) => Promise<void>) => {
  const wrapped = OutputStates.wrapCommand(command)
  return async (uid: number, ...args: Args): Promise<void> => {
    await wrapped(uid, ...args)
    void refreshOutdatedOutput(uid)
  }
}
