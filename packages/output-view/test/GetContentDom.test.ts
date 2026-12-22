import { test, expect } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getContentDom } from '../src/parts/GetContentDom/GetContentDom.ts'
import * as LinePartType from '../src/parts/LinePartType/LinePartType.ts'

test('getContentDom - renders container and lines', () => {
  const dom = getContentDom([[{ type: LinePartType.Text, value: 'x' }], [{ type: LinePartType.Text, value: 'y' }]], '')
  expect(dom[0]).toStrictEqual({
    childCount: 2,
    className: 'OutputContent',
    onKeyDown: DomEventListenerFunctions.HandleKeyDown,
    onWheel: DomEventListenerFunctions.HandleWheel,
    role: 'log',
    tabIndex: 0,
    type: VirtualDomElements.Div,
  })
  // container + two lines (each: parent + text)
  expect(dom).toHaveLength(1 + 2 * 2)
})

test('getContentDom - returns empty when error present', () => {
  expect(getContentDom([[{ type: LinePartType.Text, value: 'a' }]], 'boom')).toStrictEqual([])
})
