import type { Line } from '../Line/Line.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as LinePartType from '../LinePartType/LinePartType.ts'

interface StructuredLogEntry {
  readonly category: string
  readonly level: string
  readonly line: number
  readonly message: string
  readonly source: string
  readonly timestamp: string
}

const isStructuredLogEntry = (value: unknown): value is StructuredLogEntry => {
  if (!value || typeof value !== 'object') return false
  const entry = value as Readonly<Record<string, unknown>>
  return (
    entry.category === 'Window' &&
    typeof entry.level === 'string' &&
    typeof entry.line === 'number' &&
    typeof entry.message === 'string' &&
    typeof entry.source === 'string' &&
    typeof entry.timestamp === 'string'
  )
}

const getSourceLabel = (source: string, line: number): string => {
  const withoutQueryOrFragment = source.split(/[?#]/, 1)[0]
  const slashIndex = withoutQueryOrFragment.lastIndexOf('/')
  const name = slashIndex === -1 ? withoutQueryOrFragment : withoutQueryOrFragment.slice(slashIndex + 1)
  return line > 0 ? `${name}:${line}` : name
}

const normalizeLevel = (level: string): string => {
  return level === 'warn' ? 'warning' : level
}

export const parseStructuredLogLine = (line: string): Line | undefined => {
  if (!line.startsWith('{')) {
    return undefined
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(line)
  } catch {
    return undefined
  }
  if (!isStructuredLogEntry(parsed)) {
    return undefined
  }
  const parts: Line = [
    { type: LinePartType.LogLevel, value: normalizeLevel(parsed.level) },
    { type: LinePartType.Text, value: parsed.message },
  ]
  if (!parsed.source) {
    return parts
  }
  return [
    ...parts,
    { type: LinePartType.Text, value: ' ' },
    {
      className: ClassNames.OutputSourceLink,
      label: getSourceLabel(parsed.source, parsed.line),
      lineNumber: parsed.line,
      type: LinePartType.Link,
      value: parsed.source,
    },
  ]
}
