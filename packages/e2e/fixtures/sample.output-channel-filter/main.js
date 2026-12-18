const outputChannelProvider = {
  id: 'xyz',
  label: 'Xyz',
}

const main = async () => {
  const channel = createOutputChannel(outputChannelProvider.id)
  await activate()
  // write both lines in a single call so the output is never read between two writes
  await channel.append('test content a\ntest content b')
  registerCommand({
    id: 'xyz.sampleCommand',
    async execute() {
      await channel.append('updated content')
    },
  })
}

await main()
import { activate, createOutputChannel, registerCommand } from '@lvce-editor/api'
