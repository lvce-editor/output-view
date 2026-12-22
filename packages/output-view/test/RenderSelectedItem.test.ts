import { test, expect } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { renderSelectedItem } from '../src/parts/RenderSelectedItem/RenderSelectedItem.ts'

test('renderSelectedItem returns correct ViewletCommand when selectedOption changes', () => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    selectedOption: 'test-option',
    uid: 123,
  }

  const result = renderSelectedItem(oldState, newState)

  expect(result).toStrictEqual(['Viewlet.setValueByName', 123, 'output', 'test-option'])
})

test('renderSelectedItem returns correct ViewletCommand with different selectedOption', () => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    selectedOption: 'another-option',
    uid: 456,
  }

  const result = renderSelectedItem(oldState, newState)

  expect(result).toStrictEqual(['Viewlet.setValueByName', 456, 'output', 'another-option'])
})

test('renderSelectedItem returns correct ViewletCommand with empty selectedOption', () => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    selectedOption: '',
    uid: 789,
  }

  const result = renderSelectedItem(oldState, newState)

  expect(result).toStrictEqual(['Viewlet.setValueByName', 789, 'output', ''])
})

test('renderSelectedItem returns correct ViewletCommand with numeric selectedOption', () => {
  const oldState = createDefaultState()
  const newState = {
    ...oldState,
    selectedOption: '123',
    uid: 999,
  }

  const result = renderSelectedItem(oldState, newState)

  expect(result).toStrictEqual(['Viewlet.setValueByName', 999, 'output', '123'])
})
