import type { OutputState } from '../OutputState/OutputState.ts'

export const resize = (state: OutputState, dimensions: Readonly<Partial<Pick<OutputState, 'height' | 'width' | 'x' | 'y'>>>): OutputState => {
  return {
    ...state,
    ...dimensions,
  }
}
