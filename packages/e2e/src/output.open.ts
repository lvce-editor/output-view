import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'output.open'

// export const skip = 1

// TODO add page object
export const test: Test = async ({ expect, Extension, FileSystem, Locator, Output, Panel }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/test.txt`, 'div')
  const extensionUri = import.meta.resolve('../fixtures/sample.output-channel-basic')
  await using _extension = await Extension.addWebExtension(extensionUri)
  await Panel.open('Output')
  await Panel.selectIndex(1)

  // act
  await Output.selectChannel('xyz')

  // assert
  const text = Locator('.OutputContent')
  await expect(text).toHaveText('test content')
}
