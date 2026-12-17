import type { StateTuple } from '@lvce-editor//viewlet-registry'
import * as ViewletRegistry from '@lvce-editor//viewlet-registry'
import type { OutputState } from '../OutputState/OutputState.ts'

export const { clear, dispose, get, getCommandIds, getKeys, registerCommands, set, wrapCommand, wrapGetter } = ViewletRegistry.create<OutputState>()

// Entries are removed on dispose, so a lookup made after an await can miss.
export const find = (uid: number): StateTuple<OutputState> | undefined => get(uid)
