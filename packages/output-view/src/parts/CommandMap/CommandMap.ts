import { RendererWorker } from '@lvce-editor/rpc-registry'
import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import * as Clear from '../Clear/Clear.ts'
import { closeFindWidget } from '../CloseFindWidget/CloseFindWidget.ts'
import * as Create from '../Create/Create.ts'
import * as Diff2 from '../Diff2/Diff2.ts'
import { disableScrollLock } from '../DisableScrollLock/DisableScrollLock.ts'
import { enableScrollLock } from '../EnableScrollLock/EnableScrollLock.ts'
import * as FocusIndex from '../FocusIndex/FocusIndex.ts'
import { getComponentDom } from '../GetComponentDom/GetComponentDom.ts'
import { getComponentState } from '../GetComponentState/GetComponentState.ts'
import * as GetKeyBindings from '../GetKeyBindings/GetKeyBindings.ts'
import { handleButtonClick } from '../HandleButtonClick/HandleButtonClick.ts'
import { handleContextMenu } from '../HandleContextMenu/HandleContextMenu.ts'
import { handleData } from '../HandleData/HandleData.ts'
import { handleError } from '../HandleError/HandleError.ts'
import { handleFilterInput } from '../HandleFilterInput/HandleFilterInput.ts'
import { handleKeyDown } from '../HandleKeyDown/HandleKeyDown.ts'
import * as HandleMessagePort from '../HandleMessagePort/HandleMessagePort.ts'
import { handleScrollBarCaptureLost } from '../HandleScrollBarCaptureLost/HandleScrollBarCaptureLost.ts'
import { handleScrollBarClick, handleScrollBarPointerDown } from '../HandleScrollBarClick/HandleScrollBarClick.ts'
import { handleScrollBarMove } from '../HandleScrollBarMove/HandleScrollBarMove.ts'
import { handleSelect } from '../HandleSelect/HandleSelect.ts'
import { handleSourceLinkClick } from '../HandleSourceLinkClick/HandleSourceLinkClick.ts'
import { handleWheel } from '../HandleWheel/HandleWheel.ts'
import * as Initialize from '../Initialize/Initialize.ts'
import { loadContent } from '../LoadContent/LoadContent.ts'
import { openFindWidget } from '../OpenFindWidget/OpenFindWidget.ts'
import { getActions } from '../OutputActions/OutputActions.ts'
import * as OutputStates from '../OutputStates/OutputStates.ts'
import * as PreviewSandboxState from '../PreviewSandboxState/PreviewSandboxState.ts'
import { refresh } from '../Refresh/Refresh.ts'
import { refreshOptions } from '../RefreshOptions/RefreshOptions.ts'
import * as Render2 from '../Render2/Render2.ts'
import { renderActions } from '../RenderActions/RenderActions.ts'
import { renderEventListeners } from '../RenderEventListeners/RenderEventListeners.ts'
import * as Resize from '../Resize/Resize.ts'
import { saveOutputAs } from '../SaveOutputAs/SaveOutputAs.ts'
import * as SaveState from '../SaveState/SaveState.ts'
import { selectChannel } from '../SelectChannel/SelectChannel.ts'
import { setComponentState } from '../SetComponentState/SetComponentState.ts'
import { setDeltaY } from '../SetDeltaY/SetDeltaY.ts'
import { setLogLevel } from '../SetLogLevel/SetLogLevel.ts'
import { setOutputChannel } from '../SetOutputChannel/SetOutputChannel.ts'
import * as WatchCallback from '../WatchCallbacks/WatchCallbacks.ts'
import { wrapCommand } from '../WrapCommand/WrapCommand.ts'

const handleDirectMessagePort = (port: MessagePort, setAsRendererProcess = true): Promise<void> =>
  HandleMessagePort.handleMessagePort(port, commandMap, setAsRendererProcess)

const refreshInstanceOptions = async (uid: number): Promise<void> => {
  const current = OutputStates.find(uid)
  if (!current) {
    return
  }
  const updatedState = await refreshOptions(current.newState)
  const latest = OutputStates.find(uid)
  if (!latest) {
    return
  }
  OutputStates.set(uid, latest.oldState, { ...latest.newState, ...updatedState })
  await RendererWorker.invoke('Viewlet.requestRender', uid)
}

const setPreviewSandboxActive = async (active: boolean): Promise<void> => {
  if (PreviewSandboxState.isActive() === active) {
    return
  }
  PreviewSandboxState.setActive(active)
  await Promise.all(OutputStates.getKeys().map(refreshInstanceOptions))
}

export const commandMap = {
  'Output.clear': wrapCommand(Clear.clear),
  'Output.closeFindWidget': wrapCommand(closeFindWidget),
  'Output.create': Create.create,
  'Output.diff2': Diff2.diff2,
  'Output.disableScrollLock': wrapCommand(disableScrollLock),
  'Output.enableScrollLock': wrapCommand(enableScrollLock),
  'Output.executeWatchCallback': WatchCallback.executeWatchCallBack,
  'Output.focusIndex': wrapCommand(FocusIndex.focusIndex),
  'Output.getActions': getActions,
  'Output.getCommandIds': OutputStates.getCommandIds,
  'Output.getComponentDom': getComponentDom,
  'Output.getComponentState': getComponentState,
  'Output.getKeyBindings': GetKeyBindings.getKeyBindings,
  'Output.handleButtonClick': wrapCommand(handleButtonClick),
  'Output.handleContextMenu': wrapCommand(handleContextMenu),
  'Output.handleData': wrapCommand(handleData),
  'Output.handleError': wrapCommand(handleError),
  'Output.handleFilterInput': wrapCommand(handleFilterInput),
  'Output.handleKeyDown': wrapCommand(handleKeyDown),
  'Output.handleMessagePort': handleDirectMessagePort,
  'Output.handleScrollBarCaptureLost': wrapCommand(handleScrollBarCaptureLost),
  'Output.handleScrollBarClick': wrapCommand(handleScrollBarClick),
  'Output.handleScrollBarMove': wrapCommand(handleScrollBarMove),
  'Output.handleScrollBarPointerDown': wrapCommand(handleScrollBarPointerDown),
  'Output.handleSelect': wrapCommand(handleSelect),
  'Output.handleSourceLinkClick': wrapCommand(handleSourceLinkClick),
  'Output.handleWheel': wrapCommand(handleWheel),
  'Output.initialize': Initialize.initialize,
  'Output.loadContent2': wrapCommand(loadContent),
  'Output.openFindWidget': wrapCommand(openFindWidget),
  'Output.refresh': wrapCommand(refresh),
  'Output.refreshOptions': wrapCommand(refreshOptions),
  'Output.render2': Render2.render2,
  'Output.renderActions': OutputStates.wrapGetter(renderActions),
  'Output.renderEventListeners': renderEventListeners,
  'Output.resize': wrapCommand(Resize.resize),
  'Output.saveAs': wrapCommand(saveOutputAs),
  'Output.saveState': OutputStates.wrapGetter(SaveState.saveState),
  'Output.selectChannel': wrapCommand(selectChannel),
  'Output.setComponentState': setComponentState,
  'Output.setDeltaY': wrapCommand(setDeltaY),
  'Output.setLogLevel': setLogLevel,
  'Output.setOutputChannel': wrapCommand(setOutputChannel),
  'Output.setPreviewSandboxActive': setPreviewSandboxActive,
  'Output.terminate': ViewletRegistry.terminate,
}
