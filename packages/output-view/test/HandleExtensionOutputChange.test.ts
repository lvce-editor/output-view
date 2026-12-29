import { afterEach, beforeEach, expect, test } from '@jest/globals'
import { ExtensionManagementWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { OutputState } from '../src/parts/OutputState/OutputState.ts'
import { commandMap } from '../src/parts/CommandMap/CommandMap.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as ExtensionOutputRevisions from '../src/parts/ExtensionOutputRevisions/ExtensionOutputRevisions.ts'
import { handleExtensionOutputChange } from '../src/parts/HandleExtensionOutputChange/HandleExtensionOutputChange.ts'
import * as OutputStates from '../src/parts/OutputStates/OutputStates.ts'
import { serializeLines } from '../src/parts/SerializeLines/SerializeLines.ts'

const buildUri = 'extension-output://sample.extension/build'
const testUri = 'extension-output://sample.extension/test'

const options = [
  { id: 'build', label: 'Build', uri: buildUri },
  { id: 'test', label: 'Test', uri: testUri },
  { id: 'file', label: 'File', uri: 'file:///log.txt' },
]

const add = (uid: number, overrides: Partial<OutputState> = {}): void => {
  const state = { ...createDefaultState(), options, selectedOption: 'build', uid, ...overrides }
  OutputStates.set(uid, state, state)
}

const getText = (uid: number): string => serializeLines(OutputStates.get(uid).newState.listItems)
const getFilteredText = (uid: number): string => serializeLines(OutputStates.get(uid).newState.filteredItems)

interface DelayedReads {
  readonly read: () => Promise<string>
  readonly reads: readonly PromiseWithResolvers<string>[]
}

const createDelayedReads = (): DelayedReads => {
  const reads: PromiseWithResolvers<string>[] = []
  return {
    read: (): Promise<string> => {
      const read = Promise.withResolvers<string>()
      reads.push(read)
      return read.promise
    },
    reads,
  }
}

const waitFor = async (condition: () => boolean): Promise<void> => {
  for (let i = 0; i < 1000 && !condition(); i++) {
    await Promise.resolve()
  }
  expect(condition()).toBe(true)
}

beforeEach(() => {
  OutputStates.clear()
  ExtensionOutputRevisions.clear()
})

afterEach(() => {
  OutputStates.clear()
})

test('shows new content of the selected channel', async () => {
  using rendererWorker = RendererWorker.registerMockRpc({ 'Viewlet.requestRender': () => undefined })
  using extensions = ExtensionManagementWorker.registerMockRpc({ 'Extensions.readOutputChannel': () => 'first\nsecond' })
  add(1)

  await handleExtensionOutputChange(buildUri)

  expect(getText(1)).toBe('first\nsecond')
  expect(extensions.invocations).toStrictEqual([['Extensions.readOutputChannel', buildUri]])
  expect(rendererWorker.invocations).toStrictEqual([['Viewlet.requestRender', 1]])
})

test('ignores changes of channels that are not selected', async () => {
  using rendererWorker = RendererWorker.registerMockRpc({})
  using extensions = ExtensionManagementWorker.registerMockRpc({})
  add(1, { selectedOption: 'test' })
  add(2, { selectedOption: 'file' })
  add(3, { applicationId: 'preview' })

  await handleExtensionOutputChange(buildUri)

  expect(extensions.invocations).toStrictEqual([])
  expect(rendererWorker.invocations).toStrictEqual([])
})

test('reads the channel of the reported application', async () => {
  using rendererWorker = RendererWorker.registerMockRpc({ 'Viewlet.requestRender': () => undefined })
  using extensions = ExtensionManagementWorker.registerMockRpc({ 'Extensions.invokeForApplication': () => 'preview' })
  add(1)
  add(2, { applicationId: 'preview' })

  await handleExtensionOutputChange(buildUri, 'preview')

  expect(getText(2)).toBe('preview')
  expect(extensions.invocations).toStrictEqual([['Extensions.invokeForApplication', 'preview', 'Extensions.readOutputChannel', buildUri]])
  expect(rendererWorker.invocations).toStrictEqual([['Viewlet.requestRender', 2]])
})

test('combines changes that arrive while the channel is read', async () => {
  const { read, reads } = createDelayedReads()
  using _rendererWorker = RendererWorker.registerMockRpc({ 'Viewlet.requestRender': () => undefined })
  using _extensions = ExtensionManagementWorker.registerMockRpc({ 'Extensions.readOutputChannel': read })
  add(1)

  const refresh = handleExtensionOutputChange(buildUri)
  await Promise.all(Array.from({ length: 20 }, () => handleExtensionOutputChange(buildUri)))
  await waitFor(() => reads.length === 1)
  reads[0].resolve('partial')
  await waitFor(() => reads.length === 2)
  reads[1].resolve('complete')
  await refresh

  expect(reads).toHaveLength(2)
  expect(getText(1)).toBe('complete')
})

test('keeps filter and scroll changes made while the channel is read', async () => {
  const { read, reads } = createDelayedReads()
  using _rendererWorker = RendererWorker.registerMockRpc({ 'Viewlet.requestRender': () => undefined })
  using _extensions = ExtensionManagementWorker.registerMockRpc({ 'Extensions.readOutputChannel': read })
  add(1)

  const refresh = handleExtensionOutputChange(buildUri)
  await waitFor(() => reads.length === 1)
  await commandMap['Output.handleFilterInput'](1, 'b')
  const { newState, oldState } = OutputStates.get(1)
  OutputStates.set(1, oldState, { ...newState, deltaY: 36, followOutput: false })
  reads[0].resolve('a\nb')
  await refresh

  expect(getText(1)).toBe('a\nb')
  expect(getFilteredText(1)).toBe('b')
  expect(OutputStates.get(1).newState).toMatchObject({ deltaY: 36, filterValue: 'b', followOutput: false })
})

test('drops the content of a channel that is no longer selected', async () => {
  const { read, reads } = createDelayedReads()
  using rendererWorker = RendererWorker.registerMockRpc({ 'Viewlet.requestRender': () => undefined })
  using _extensions = ExtensionManagementWorker.registerMockRpc({
    'Extensions.readOutputChannel': (uri: string) => (uri === buildUri ? read() : 'test content'),
  })
  add(1)

  const refresh = handleExtensionOutputChange(buildUri)
  await waitFor(() => reads.length === 1)
  await commandMap['Output.selectChannel'](1, 'test')
  reads[0].resolve('build content')
  await refresh

  expect(OutputStates.get(1).newState.selectedOption).toBe('test')
  expect(getText(1)).toBe('test content')
  expect(rendererWorker.invocations).toStrictEqual([])
})

test('shows a change that is reported while the channel is being selected', async () => {
  const { read, reads } = createDelayedReads()
  using rendererWorker = RendererWorker.registerMockRpc({ 'Viewlet.requestRender': () => undefined })
  using _extensions = ExtensionManagementWorker.registerMockRpc({ 'Extensions.readOutputChannel': read })
  add(1, { selectedOption: 'test' })

  const select = commandMap['Output.selectChannel'](1, 'build')
  await waitFor(() => reads.length === 1)
  await handleExtensionOutputChange(buildUri)
  expect(reads).toHaveLength(1)
  reads[0].resolve('before')
  await select
  await waitFor(() => reads.length === 2)
  reads[1].resolve('before\nafter')
  await waitFor(() => rendererWorker.invocations.length === 1)

  expect(getText(1)).toBe('before\nafter')
})

test('ignores a view that is closed while the channel is read', async () => {
  const { read, reads } = createDelayedReads()
  using rendererWorker = RendererWorker.registerMockRpc({ 'Viewlet.requestRender': () => undefined })
  using _extensions = ExtensionManagementWorker.registerMockRpc({ 'Extensions.readOutputChannel': read })
  add(1)

  const refresh = handleExtensionOutputChange(buildUri)
  await waitFor(() => reads.length === 1)
  OutputStates.dispose(1)
  reads[0].resolve('late')
  await refresh

  expect(OutputStates.find(1)).toBeUndefined()
  expect(rendererWorker.invocations).toStrictEqual([])
})

test('keeps updating after a failed render', async () => {
  let content = 'one'
  let fail = true
  using _rendererWorker = RendererWorker.registerMockRpc({
    'Viewlet.requestRender'() {
      if (fail) {
        throw new Error('render failed')
      }
    },
  })
  using _extensions = ExtensionManagementWorker.registerMockRpc({ 'Extensions.readOutputChannel': () => content })
  add(1)

  await expect(handleExtensionOutputChange(buildUri)).resolves.toBeUndefined()
  fail = false
  content = 'two'
  await handleExtensionOutputChange(buildUri)

  expect(getText(1)).toBe('two')
})
