import { test, expect } from '@jest/globals'
import { restoreState } from '../src/parts/RestoreState/RestoreState.ts'

test('restoreState - returns default values when savedState is null', () => {
  const result = restoreState(null)
  expect(result).toStrictEqual({
    filterValue: '',
    scrollLockEnabled: false,
    selectedOption: '',
  })
})

test('restoreState - returns default values when savedState is undefined', () => {
  const result = restoreState(undefined)
  expect(result).toStrictEqual({
    filterValue: '',
    scrollLockEnabled: false,
    selectedOption: '',
  })
})

test('restoreState - returns default values when savedState is empty object', () => {
  const result = restoreState({})
  expect(result).toStrictEqual({
    filterValue: '',
    scrollLockEnabled: false,
    selectedOption: '',
  })
})

test('restoreState - returns saved filterValue when valid', () => {
  const result = restoreState({ filterValue: 'test-filter' })
  expect(result).toStrictEqual({
    filterValue: 'test-filter',
    scrollLockEnabled: false,
    selectedOption: '',
  })
})

test('restoreState - returns default filterValue when type is invalid', () => {
  const result = restoreState({ filterValue: 123 })
  expect(result).toStrictEqual({
    filterValue: '',
    scrollLockEnabled: false,
    selectedOption: '',
  })
})

test('restoreState - returns saved selectedOption when valid', () => {
  const result = restoreState({ selectedOption: 'test-option' })
  expect(result).toStrictEqual({
    filterValue: '',
    scrollLockEnabled: false,
    selectedOption: 'test-option',
  })
})

test('restoreState - returns default selectedOption when type is invalid', () => {
  const result = restoreState({ selectedOption: 456 })
  expect(result).toStrictEqual({
    filterValue: '',
    scrollLockEnabled: false,
    selectedOption: '',
  })
})

test('restoreState - returns saved scrollLockEnabled when valid', () => {
  const result = restoreState({ scrollLockEnabled: true })
  expect(result).toStrictEqual({
    filterValue: '',
    scrollLockEnabled: true,
    selectedOption: '',
  })
})

test('restoreState - returns default scrollLockEnabled when type is invalid', () => {
  const result = restoreState({ scrollLockEnabled: 'invalid' })
  expect(result).toStrictEqual({
    filterValue: '',
    scrollLockEnabled: false,
    selectedOption: '',
  })
})

test('restoreState - returns all saved values when all are valid', () => {
  const result = restoreState({
    filterValue: 'test-filter',
    scrollLockEnabled: true,
    selectedOption: 'test-option',
  })
  expect(result).toStrictEqual({
    filterValue: 'test-filter',
    scrollLockEnabled: true,
    selectedOption: 'test-option',
  })
})
