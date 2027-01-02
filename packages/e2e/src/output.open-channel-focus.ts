import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'output.open-channel-focus'

export const test: Test = async ({ Command, expect, Extension, Locator }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/sample.output-channel-multiple')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const content = Locator('.OutputContent')
  const select = Locator('[name="output"]')

  // act
  await Command.execute('Layout.openOutput', 'second')

  // assert
  await expect(select).toHaveValue('second')
  await expect(content).toHaveText('second channel content')
  await expect(content).toBeFocused()
}
