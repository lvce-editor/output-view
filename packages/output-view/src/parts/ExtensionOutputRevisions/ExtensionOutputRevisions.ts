// Counts the reported changes of each extension output channel, so that a view
// can tell whether its lines were read before or after the latest change.
const revisions = new Map<string, number>()

const getKey = (uri: string, applicationId: string | undefined): string => {
  return JSON.stringify([applicationId ?? null, uri])
}

export const get = (uri: string, applicationId: string | undefined): number => {
  return revisions.get(getKey(uri, applicationId)) || 0
}

export const increment = (uri: string, applicationId: string | undefined): void => {
  revisions.set(getKey(uri, applicationId), get(uri, applicationId) + 1)
}

export const clear = (): void => {
  revisions.clear()
}
