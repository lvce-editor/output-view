/* eslint-disable rpc/prefer-using-mock-rpc */
import { test, expect } from '@jest/globals'
import { FileSystemWorker } from '@lvce-editor/rpc-registry'
import { setupChangeListener } from '../src/parts/SetupChangeListener/SetupChangeListener.ts'
import * as WatchCallbacks from '../src/parts/WatchCallbacks/WatchCallbacks.ts'

test('should setup change listener with new watch id', async () => {
  using mockRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.watchFile': () => undefined,
  })

  const oldWatchId = 0
  const newWatchId = 123
  const uri = '/test/path'

  await setupChangeListener(oldWatchId, newWatchId, uri)

  expect(WatchCallbacks.hasWatchCallback(newWatchId)).toBe(true)
  expect(mockRpc.invocations).toStrictEqual([['FileSystem.watchFile', newWatchId, uri, 7001]])
})

test('should cleanup old watch id and setup new one', async () => {
  using mockRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.unwatchFile': () => undefined,
    'FileSystem.watchFile': () => undefined,
  })

  const oldWatchId = 456
  const newWatchId = 789
  const uri = '/test/path'

  // Register old callback first
  WatchCallbacks.registerWatchCallback(oldWatchId, async () => {})
  expect(WatchCallbacks.hasWatchCallback(oldWatchId)).toBe(true)

  await setupChangeListener(oldWatchId, newWatchId, uri)

  expect(WatchCallbacks.hasWatchCallback(oldWatchId)).toBe(false)
  expect(WatchCallbacks.hasWatchCallback(newWatchId)).toBe(true)
  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.unwatchFile', oldWatchId],
    ['FileSystem.watchFile', newWatchId, uri, 7001],
  ])
})

test('should not watch isolated extension output as a file', async () => {
  const mockRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.watchFile': () => undefined,
  })

  const newWatchId = 9001
  await setupChangeListener(0, newWatchId, 'extension-output://test.extension/channel')

  expect(WatchCallbacks.hasWatchCallback(newWatchId)).toBe(false)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('should clean up old file watcher when selecting isolated extension output', async () => {
  const mockRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.unwatchFile': () => undefined,
  })
  WatchCallbacks.registerWatchCallback(456, async () => {})

  const newWatchId = 9002
  await setupChangeListener(456, newWatchId, 'extension-output://test.extension/channel')

  expect(WatchCallbacks.hasWatchCallback(456)).toBe(false)
  expect(WatchCallbacks.hasWatchCallback(newWatchId)).toBe(false)
  expect(mockRpc.invocations).toStrictEqual([['FileSystem.unwatchFile', 456]])
})

test('should handle errors gracefully', async () => {
  using mockRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.unwatchFile': () => {
      throw new Error('FileSystem error')
    },
    'FileSystem.watchFile': () => undefined,
  })

  const oldWatchId = 123 // Non-zero to trigger unwatchFile
  const newWatchId = 456
  const uri = '/test/path'

  // Should not throw, but watchFile won't be called due to error handling
  await expect(setupChangeListener(oldWatchId, newWatchId, uri)).resolves.toBeUndefined()
  expect(mockRpc.invocations).toStrictEqual([['FileSystem.unwatchFile', oldWatchId]])
})

test('should call FileSystem methods with correct parameters', async () => {
  using mockRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.unwatchFile': () => undefined,
    'FileSystem.watchFile': () => undefined,
  })

  const oldWatchId = 456
  const newWatchId = 789
  const uri = '/test/path'

  await setupChangeListener(oldWatchId, newWatchId, uri)

  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.unwatchFile', oldWatchId],
    ['FileSystem.watchFile', newWatchId, uri, 7001],
  ])
})
