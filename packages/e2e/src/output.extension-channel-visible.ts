import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'output.extension-channel-visible'

// This scenario requires the installed-extension host to register and forward the fixture output channel.
export const skip = 1

export const test: Test = async ({ expect, Extension, Locator, Panel }) => {
  const extensionUri = import.meta.resolve('../fixtures/sample.extension-api-output-channel-visible')
  await using _extension = await Extension.addWebExtension(extensionUri)

  await Panel.open('Output')
  await Panel.selectIndex(1)

  const outputOption = Locator('[name="output"] option[value="sample-extension-output-visible"]')
  await expect(outputOption).toHaveText('Extension Output Visible')
}
