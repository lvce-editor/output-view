export const isFileNotFoundError = (error: unknown): boolean => {
  return !!error && typeof error === 'object' && 'message' in error && typeof error.message === 'string' && error.message.includes('File not found')
}
