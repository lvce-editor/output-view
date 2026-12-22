import { beforeEach, expect, jest, test } from '@jest/globals'
import { createMockRpc } from '@lvce-editor/rpc'
import { RendererProcess } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'
import * as OutputStates from '../src/parts/OutputStates/OutputStates.ts'
import * as Render2 from '../src/parts/Render2/Render2.ts'

beforeEach(() => {
  OutputStates.clear()
})

test('render2 returns renderer commands when no direct renderer is connected', () => {
  const uid = 1
  const oldState = createDefaultState()
  const newState = { ...oldState, filterValue: 'error', uid }
  OutputStates.set(uid, oldState, newState)

  expect(Render2.render2(uid, [DiffType.RenderFilterValue])).toStrictEqual([['Viewlet.setValueByName', uid, 'filter', 'error']])
})

test('render2 queues renderer commands and returns a lightweight commit marker', async () => {
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 17)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))
  const uid = 2
  const oldState = createDefaultState()
  const newState = { ...oldState, filterValue: 'error', uid }
  OutputStates.set(uid, oldState, newState)

  const result = await Render2.render2(uid, [DiffType.RenderFilterValue])

  expect(queueCommands).toHaveBeenCalledWith(uid, [['Viewlet.setValueByName', uid, 'filter', 'error']])
  expect(result).toStrictEqual([['Viewlet.commitPending', uid, 17]])
})
