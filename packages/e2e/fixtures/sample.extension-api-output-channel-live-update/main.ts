import { activate, createOutputChannel, registerCommand } from '@lvce-editor/api'

const output = createOutputChannel('sample-extension-output-live')
const other = createOutputChannel('sample-extension-output-live-other')

const main = async (): Promise<void> => {
  await activate()
  await output.append('live before')
  await other.append('other before')

  registerCommand({
    id: 'sample.extensionOutput.write',
    async execute() {
      await output.appendLine('')
      await output.append(' after')
    },
  })
  registerCommand({
    id: 'sample.extensionOutput.burst',
    async execute() {
      await output.clear()
      await Promise.all(Array.from({ length: 20 }, (_, index) => output.append(`${index},`)))
    },
  })
  registerCommand({
    id: 'sample.extensionOutput.replace',
    async execute() {
      await output.replace('live replaced')
    },
  })
  registerCommand({
    id: 'sample.extensionOutput.clear',
    async execute() {
      await output.clear()
    },
  })
  registerCommand({
    id: 'sample.extensionOutput.writeOther',
    async execute() {
      await other.append(' and after')
    },
  })
}

main()
