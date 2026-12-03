import { test, expect } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleContextMenu } from '../src/parts/HandleContextMenu/HandleContextMenu.ts'

test.each([
  ['returns the same state for now', 100, 200, 0],
  ['handles different coordinates', 500, 300, 1],
  ['handles different button values', 0, 0, 2],
  ['handles negative coordinates', -100, -200, 0],
])('handleContextMenu %s', async (_description, x, y, button) => {
  const state = createDefaultState()
  await expect(handleContextMenu(state, x, y, button)).resolves.toBe(state)
})
