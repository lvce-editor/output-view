import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'output.extension-channel-open'

// This scenario requires the installed-extension host to register and forward the fixture output channel.
export const skip = 1

export const test: Test = async ({ Command, expect, Extension, Locator, Output, Panel }) => {
  const extensionUri = import.meta.resolve('../fixtures/sample.extension-api-output-channel-open')
  await Extension.addWebExtension(extensionUri)

  await Panel.open('Output')
  await Command.execute('Panel.selectIndex', 1)
  await Output.selectChannel('sample-extension-output-open')

  const outputSelect = Locator('[name="output"]')
  await expect(outputSelect).toHaveValue('sample-extension-output-open')
  const outputContent = Locator('.OutputContent')
  await expect(outputContent).toHaveText('extension booted\npre-open line')
}
