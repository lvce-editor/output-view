import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'output.save-as'

// This scenario requires the full editor output channel and its filesystem integration.
export const skip = 1

export const test: Test = async ({ Command, Dialog, expect, Extension, FileSystem, Locator, Output, Panel, QuickPick }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/test.txt`, 'div')
  const extensionUri = import.meta.resolve('../fixtures/sample.output-channel-basic')
  await Extension.addWebExtension(extensionUri)
  await Panel.open('Output')
  await Command.execute('Panel.selectIndex', 1)

  // act
  await Output.selectChannel('xyz')

  // assert
  const select = Locator('[name="output"]')
  await expect(select).toHaveValue('xyz')
  const text = Locator('.OutputContent')
  await expect(text).toHaveText('test content')

  // act
  await Dialog.mockSaveFilePicker(() => {
    return 'memfs://output.txt'
  })
  await Command.execute('Output.saveAs')

  // TODO add assertion for file system
  const content = await FileSystem.readFile('memfs://output.txt')
  if (content !== 'test content') {
    throw new Error(`content did not match`)
  }
}
