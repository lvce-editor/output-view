import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'output.extension-channel-live-update'

// Requires a server version with an extension api and an extension management worker that report output channel changes.
export const skip = 1

export const test: Test = async ({ expect, Extension, Locator, Output, Panel, QuickPick }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/sample.extension-api-output-channel-live-update')
  await Extension.addWebExtension(extensionUri)
  await Panel.open('Output')
  await Panel.selectIndex(1)
  await Output.selectChannel('sample-extension-output-live')
  const content = Locator('.OutputContent')
  await expect(content).toHaveText('live before')

  const run = async (label: string): Promise<void> => {
    await QuickPick.open()
    await QuickPick.setValue(`>${label}`)
    await QuickPick.selectItem(label)
  }

  // act
  await run('Write Extension Output')

  // assert
  await expect(content).toHaveText('live before after')

  // act
  await run('Write Other Extension Output')
  await run('Replace Extension Output')

  // assert
  await expect(content).toHaveText('live replaced')

  // act
  await run('Write Extension Output Burst')

  // assert
  await expect(content).toHaveText('0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,')

  // act
  await run('Clear Extension Output')

  // assert
  await expect(content).toHaveText('')

  // act
  await Output.selectChannel('sample-extension-output-live-other')

  // assert
  await expect(content).toHaveText('other before and after')

  // act
  await run('Write Other Extension Output')

  // assert
  await expect(content).toHaveText('other before and after and after')
}
