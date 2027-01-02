import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'output.auto-scroll'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, Output }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/test.txt`, 'div')
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample.output-channel-auto-scroll'))
  await Output.show()
  await Output.selectChannel('auto-scroll')
  const initialTail = Locator('.OutputContent > .Line', { hasText: 'line 999' })
  await expect(initialTail).toBeVisible()

  await Command.executeExtensionCommand('auto-scroll.append')
  // The test editor does not forward extension output change notifications yet.
  await Command.execute('Output.refresh')
  const appendedLine = Locator('.OutputContent > .Line', { hasText: 'line 1000' })
  await expect(appendedLine).toBeVisible()

  await Command.execute('Output.handleKeyDown', 'Home')
  const firstLine = Locator('.OutputContent .Line').nth(0)
  await expect(firstLine).toHaveText('line 0')
  await Command.executeExtensionCommand('auto-scroll.append')
  // The test editor does not forward extension output change notifications yet.
  await Command.execute('Output.refresh')
  await expect(firstLine).toHaveText('line 0')

  await Command.execute('Output.handleKeyDown', 'End')
  const resumedTail = Locator('.OutputContent > .Line', { hasText: 'line 1001' })
  await expect(resumedTail).toBeVisible()
  await Command.executeExtensionCommand('auto-scroll.append')
  // The test editor does not forward extension output change notifications yet.
  await Command.execute('Output.refresh')
  const resumedAppend = Locator('.OutputContent > .Line', { hasText: 'line 1002' })
  await expect(resumedAppend).toBeVisible()
  const offscreenLine = Locator('.OutputContent .Line').nth(100)
  await expect(offscreenLine).toHaveCount(0)
}
