import { type Rpc, LazyTransferMessagePortRpcParent } from '@lvce-editor/rpc'
import { RendererWorker, RpcId } from '@lvce-editor/rpc-registry'
import { handleExtensionOutputChange } from '../HandleExtensionOutputChange/HandleExtensionOutputChange.ts'

export const createExtensionManagementWorkerRpc = async (): Promise<Rpc> => {
  const rpc = LazyTransferMessagePortRpcParent.create({
    commandMap: {
      'Output.handleExtensionOutputChange': handleExtensionOutputChange,
    },
    send: (port) => RendererWorker.sendMessagePortToExtensionManagementWorker(port, RpcId.OutputWorker),
  })
  return rpc
}
